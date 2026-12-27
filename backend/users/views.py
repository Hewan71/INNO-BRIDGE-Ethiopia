from django.utils import timezone
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User, AccountDeletionRequest
from .serializers import (
    RegisterSerializer,
    InvestorListSerializer,
    AdminUserSerializer,
)


def is_platform_admin(user):
    return (
        getattr(user, "role", None) == "admin"
        or user.is_staff
    )


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(ObtainAuthToken):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)

        if response.status_code == 200:
            token = Token.objects.get(key=response.data["token"])
            user = token.user

            return Response({
                "token": token.key,
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
            })

        return response


class AdminInvestorListView(generics.ListAPIView):
    serializer_class = InvestorListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_platform_admin(self.request.user):
            return User.objects.none()

        return User.objects.filter(
            role="investor"
        ).order_by("username")


# Admin: view all registered users
class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_platform_admin(self.request.user):
            return User.objects.none()

        return User.objects.all().order_by("role", "username")

    def list(self, request, *args, **kwargs):
        if not is_platform_admin(request.user):
            return Response(
                {"error": "Only administrators can manage users."},
                status=status.HTTP_403_FORBIDDEN,
            )

        return super().list(request, *args, **kwargs)


# Admin: deactivate or reactivate a user
class AdminUserStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_platform_admin(request.user):
            return Response(
                {"error": "Only administrators can manage users."},
                status=status.HTTP_403_FORBIDDEN,
            )

        target = get_object_or_404(User, pk=pk)

        # Protect administrator accounts.
        if target.role == "admin" or target.is_superuser:
            return Response(
                {"error": "Administrator accounts cannot be changed here."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):
            return Response(
                {"error": "is_active must be true or false."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target.is_active = is_active
        target.save(update_fields=["is_active"])

        # Remove existing login tokens when deactivating.
        # The user must log in again after reactivation.
        if not is_active:
            Token.objects.filter(user=target).delete()

        return Response({
            "message": (
                "User account activated successfully."
                if is_active
                else "User account deactivated successfully."
            ),
            "user_id": target.id,
            "is_active": target.is_active,
        })


# Admin: permanently delete a user
class AdminUserDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if not is_platform_admin(request.user):
            return Response(
                {"error": "Only administrators can delete users."},
                status=status.HTTP_403_FORBIDDEN,
            )

        target = get_object_or_404(User, pk=pk)

        # Never allow deletion of an administrator through this endpoint.
        if target.role == "admin" or target.is_superuser:
            return Response(
                {"error": "Administrator accounts are protected."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = target.username
        target.delete()

        return Response({
            "message": f"User {username} was permanently deleted."
        })


# User: request account deletion
class AccountDeletionRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if user.role == "admin" or user.is_superuser:
            return Response(
                {"error": "Administrator accounts cannot request deletion here."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = AccountDeletionRequest.objects.filter(
            user=user,
            status="pending",
        ).first()

        if existing:
            return Response({
                "message": "You already have a pending deletion request.",
                "status": existing.status,
            })

        deletion_request = AccountDeletionRequest.objects.create(
            user=user
        )

        return Response(
            {
                "message": "Your account deletion request was submitted.",
                "status": deletion_request.status,
            },
            status=status.HTTP_201_CREATED,
        )


# Admin: view account deletion requests
class AdminDeletionRequestListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_platform_admin(request.user):
            return Response(
                {"error": "Only administrators can view these requests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        requests = AccountDeletionRequest.objects.select_related(
            "user"
        ).order_by("-created_at")

        data = [
            {
                "id": item.id,
                "user_id": item.user_id,
                "username": item.user.username,
                "email": item.user.email,
                "role": item.user.role,
                "status": item.status,
                "created_at": item.created_at,
            }
            for item in requests
        ]

        return Response(data)


# Admin: approve or reject a deletion request
class AdminDeletionRequestReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_platform_admin(request.user):
            return Response(
                {"error": "Only administrators can review requests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        deletion_request = get_object_or_404(
            AccountDeletionRequest.objects.select_related("user"),
            pk=pk,
        )

        decision = request.data.get("status")

        if decision not in ["approved", "rejected"]:
            return Response(
                {"error": "Status must be approved or rejected."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target = deletion_request.user

        if target.role == "admin" or target.is_superuser:
            return Response(
                {"error": "Administrator accounts are protected."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if decision == "approved":
            username = target.username

            # Deleting the user also deletes this request and related
            # records according to their model relationships.
            target.delete()

            return Response({
                "message": f"Account deletion approved for {username}."
            })

        deletion_request.status = "rejected"
        deletion_request.reviewed_at = timezone.now()
        deletion_request.reviewed_by = request.user
        deletion_request.save()

        return Response({
            "message": f"Deletion request for {target.username} was rejected."
        })