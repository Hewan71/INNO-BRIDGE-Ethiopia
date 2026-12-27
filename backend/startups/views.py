
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    StartupProfile,
    StartupApplication,
    InvestorInterest,
    InvestorStartupMessage,
    Notification,
)

from .serializers import (
    StartupProfileSerializer,
    StartupApplicationSerializer,
)


# Helper function: Check whether the logged-in user is an admin.
def is_admin_user(user):
    return (
        getattr(user, "role", None) == "admin"
        or user.is_staff
    )


# Helper function: Create a notification for a user.
def create_notification(
    recipient,
    interest,
    title,
    message,
    notification_type,
):
    Notification.objects.create(
        recipient=recipient,
        interest=interest,
        title=title,
        message=message,
        notification_type=notification_type,
    )


# 1. List and create startup profiles
class StartupProfileListCreateView(generics.ListCreateAPIView):
    serializer_class = StartupProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Admins can view all startup profiles.
        if is_admin_user(user):
            return StartupProfile.objects.all()

        # Other users can view only their own startup profile.
        return StartupProfile.objects.filter(user=user)

    def perform_create(self, serializer):
        user = self.request.user

        # Only startup accounts can create startup profiles.
        if getattr(user, "role", None) != "startup":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(
                "Only startup accounts can create startup profiles."
            )

        # Prevent a user from creating multiple startup profiles.
        if StartupProfile.objects.filter(user=user).exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError(
                "You already have a startup profile."
            )

        # Always associate the profile with the logged-in user.
        serializer.save(user=user)


# 2. List and create startup applications
class StartupApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = StartupApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Administrators can view all applications.
        if is_admin_user(user):
            return StartupApplication.objects.all().order_by(
                "-created_at"
            )

        # Startups can view only their own applications.
        startup = StartupProfile.objects.filter(
            user=user
        ).first()

        if startup:
            return StartupApplication.objects.filter(
                startup=startup
            ).order_by("-created_at")

        # Other roles cannot view applications through this endpoint.
        return StartupApplication.objects.none()

    def perform_create(self, serializer):
        user = self.request.user

        # Only startup accounts may submit applications.
        if getattr(user, "role", None) != "startup":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(
                "Only startup accounts can submit applications."
            )

        # Find the logged-in user's own startup profile.
        startup = StartupProfile.objects.filter(
            user=user
        ).first()

        if not startup:
            from rest_framework.exceptions import ValidationError
            raise ValidationError(
                "Please create your startup profile before submitting an idea."
            )

        # Never trust a startup ID sent by the frontend.
        serializer.save(startup=startup)


# 3. Admin dashboard statistics
class AdminStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return Response(
                {
                    "error": "Only administrators can view dashboard statistics."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response({
            "total_startups": StartupProfile.objects.count(),
            "pending_applications": StartupApplication.objects.filter(
                status="pending"
            ).count(),
            "approved_applications": StartupApplication.objects.filter(
                status="approved"
            ).count(),
            "rejected_applications": StartupApplication.objects.filter(
                status="rejected"
            ).count(),
        })


# 4. List pending startup applications — admin only
class PendingApplicationsView(generics.ListAPIView):
    serializer_class = StartupApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_admin_user(self.request.user):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(
                "Only administrators can view pending applications."
            )

        return StartupApplication.objects.filter(
            status="pending"
        ).order_by("-created_at")


# 5. List approved startup applications for investors and admins
class ApprovedStartupsView(generics.ListAPIView):
    serializer_class = StartupApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        is_allowed = (
            getattr(user, "role", None) in ["investor", "admin"]
            or user.is_staff
        )

        if not is_allowed:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(
                "Only investors and administrators can view approved startup ideas."
            )

        return StartupApplication.objects.filter(
            status="approved"
        ).order_by("-created_at")


# 6. Approve or reject an application — admin only
class ApplicationReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_admin_user(request.user):
            return Response(
                {"error": "Only administrators can review applications."},
                status=status.HTTP_403_FORBIDDEN,
            )

        application = get_object_or_404(
            StartupApplication,
            pk=pk,
        )

        status_value = request.data.get("status")
        rejection_reason = request.data.get("rejection_reason", "")

        if status_value not in ["approved", "rejected"]:
            return Response(
                {"error": "Status must be approved or rejected."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if (
            status_value == "rejected"
            and not rejection_reason.strip()
        ):
            return Response(
                {"error": "Please provide a rejection reason."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        application.status = status_value

        if status_value == "rejected":
            application.rejection_reason = rejection_reason.strip()
        else:
            application.rejection_reason = ""

        application.save()

        serializer = StartupApplicationSerializer(application)
        return Response(serializer.data)


# 7. List all applications for admin management
class AllApplicationsView(generics.ListAPIView):
    serializer_class = StartupApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_admin_user(self.request.user):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(
                "Only administrators can view all applications."
            )

        return StartupApplication.objects.all().order_by(
            "-created_at"
        )


# 8. Investor expresses interest in an approved startup idea
class InvestorInterestCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if getattr(request.user, "role", None) != "investor":
            return Response(
                {"error": "Only investors can express interest."},
                status=status.HTTP_403_FORBIDDEN,
            )

        application = get_object_or_404(
            StartupApplication.objects.select_related(
                "startup",
                "startup__user",
            ),
            pk=pk,
            status="approved",
        )

        interest, created = InvestorInterest.objects.get_or_create(
            investor=request.user,
            application=application,
        )

        if not created:
            return Response(
                {
                    "message": "You have already expressed interest.",
                    "interest_id": interest.id,
                    "status": interest.status,
                },
                status=status.HTTP_200_OK,
            )

        # Notify the startup owner about the new investor interest.
        create_notification(
            recipient=application.startup.user,
            interest=interest,
            title="New investor interest",
            message=(
                f"{request.user.username} expressed interest in "
                f"your idea: {application.idea_title}."
            ),
            notification_type="investor_interest",
        )

        return Response(
            {
                "message": "Interest submitted successfully.",
                "interest_id": interest.id,
                "application_id": application.id,
                "idea_title": application.idea_title,
                "status": interest.status,
            },
            status=status.HTTP_201_CREATED,
        )


# 9. List the logged-in investor's interests
class MyInvestorInterestsView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if getattr(self.request.user, "role", None) != "investor":
            return InvestorInterest.objects.none()

        return (
            InvestorInterest.objects
            .filter(investor=self.request.user)
            .select_related("application", "application__startup")
        )

    def list(self, request, *args, **kwargs):
        if getattr(request.user, "role", None) != "investor":
            return Response(
                {"error": "Only investors can view their interests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        interests = self.get_queryset()

        data = [
            {
                "id": interest.id,
                "application_id": interest.application_id,
                "idea_title": interest.application.idea_title,
                "startup_name": (
                    interest.application.startup.startup_name
                ),
                "status": interest.status,
                "created_at": interest.created_at,
            }
            for interest in interests
        ]

        return Response(data)


# 10. Admin lists investor connection requests
class AdminInvestorInterestsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return Response(
                {"error": "Only administrators can view these requests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        interests = InvestorInterest.objects.select_related(
            "investor",
            "application",
            "application__startup",
        ).order_by("-created_at")

        data = [
            {
                "id": interest.id,
                "application_id": interest.application_id,
                "idea_title": interest.application.idea_title,
                "startup_name": interest.application.startup.startup_name,
                "investor_username": interest.investor.username,
                "investor_name": (
                    f"{interest.investor.first_name} "
                    f"{interest.investor.last_name}"
                ).strip() or interest.investor.username,
                "investor_email": interest.investor.email,
                "status": interest.status,
                "created_at": interest.created_at,
            }
            for interest in interests
        ]

        return Response(data)


# 11. Admin accepts or declines an investor connection request
class AdminInvestorInterestReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_admin_user(request.user):
            return Response(
                {"error": "Only administrators can review these requests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        interest = get_object_or_404(
            InvestorInterest.objects.select_related(
                "investor",
                "application",
                "application__startup",
                "application__startup__user",
            ),
            pk=pk,
        )

        decision = request.data.get("status")

        if decision not in ["accepted", "declined"]:
            return Response(
                {"error": "Status must be accepted or declined."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        previous_status = interest.status

        interest.status = decision
        interest.save(update_fields=["status"])

        # Notify both parties only the first time the connection is accepted.
        if decision == "accepted" and previous_status != "accepted":
            idea_title = interest.application.idea_title

            create_notification(
                recipient=interest.investor,
                interest=interest,
                title="Connection accepted",
                message=(
                    f"Your connection request for '{idea_title}' "
                    "has been accepted. You can now message the startup."
                ),
                notification_type="connection_accepted",
            )

            create_notification(
                recipient=interest.application.startup.user,
                interest=interest,
                title="Investor connection accepted",
                message=(
                    f"The connection request for '{idea_title}' "
                    f"from {interest.investor.username} has been accepted."
                ),
                notification_type="connection_accepted",
            )

        return Response({
            "id": interest.id,
            "application_id": interest.application_id,
            "idea_title": interest.application.idea_title,
            "status": interest.status,
            "message": (
                "Investor connection accepted."
                if decision == "accepted"
                else "Investor connection declined."
            ),
        })


# 12. Show investor requests to the startup that owns the idea
class StartupInvestorRequestsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "role", None) != "startup":
            return Response(
                {"error": "Only startups can view these requests."},
                status=status.HTTP_403_FORBIDDEN,
            )

        startup = StartupProfile.objects.filter(
            user=request.user
        ).first()

        if not startup:
            return Response(
                {"error": "Please create your startup profile first."},
                status=status.HTTP_404_NOT_FOUND,
            )

        interests = InvestorInterest.objects.filter(
            application__startup=startup
        ).select_related(
            "investor",
            "application",
        ).order_by("-created_at")

        data = []

        for interest in interests:
            investor = interest.investor

            data.append({
                "id": interest.id,
                "application_id": interest.application_id,
                "idea_title": interest.application.idea_title,
                "investor_username": investor.username,
                "investor_name": (
                    f"{investor.first_name} {investor.last_name}".strip()
                    or investor.username
                ),
                "investor_email": (
                    investor.email if interest.status == "accepted" else ""
                ),
                "status": interest.status,
                "created_at": interest.created_at,
            })

        return Response(data)


# 13. Read and send messages after admin approval
class InvestorStartupMessagesView(APIView):
    permission_classes = [IsAuthenticated]

    def get_interest_for_user(self, request, pk):
        interest = get_object_or_404(
            InvestorInterest.objects.select_related(
                "investor",
                "application",
                "application__startup",
                "application__startup__user",
            ),
            pk=pk,
        )

        is_investor = interest.investor_id == request.user.id

        is_startup = (
            interest.application.startup.user_id == request.user.id
        )

        if not (is_investor or is_startup):
            return None

        return interest

    def get(self, request, pk):
        interest = self.get_interest_for_user(request, pk)

        if interest is None:
            return Response(
                {"error": "You cannot access this conversation."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if interest.status != "accepted":
            return Response(
                {"error": "Messaging is available after admin approval."},
                status=status.HTTP_403_FORBIDDEN,
            )

        messages = interest.messages.select_related("sender").all()

        data = [
            {
                "id": item.id,
                "message": item.message,
                "sender_id": item.sender_id,
                "sender_username": item.sender.username,
                "created_at": item.created_at,
                "is_mine": item.sender_id == request.user.id,
            }
            for item in messages
        ]

        return Response(data)

    def post(self, request, pk):
        interest = self.get_interest_for_user(request, pk)

        if interest is None:
            return Response(
                {"error": "You cannot send messages in this conversation."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if interest.status != "accepted":
            return Response(
                {"error": "Messaging is available after admin approval."},
                status=status.HTTP_403_FORBIDDEN,
            )

        message_text = request.data.get("message", "").strip()

        if not message_text:
            return Response(
                {"error": "Message cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(message_text) > 5000:
            return Response(
                {"error": "Message cannot exceed 5000 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_message = InvestorStartupMessage.objects.create(
            interest=interest,
            sender=request.user,
            message=message_text,
        )

        # Find the other participant in this conversation.
        if interest.investor_id == request.user.id:
            recipient = interest.application.startup.user
        else:
            recipient = interest.investor

        # Notify the other participant about the new message.
        create_notification(
            recipient=recipient,
            interest=interest,
            title=f"New message from {request.user.username}",
            message=(
                f"{interest.application.idea_title}: "
                f"{message_text[:120]}"
            ),
            notification_type="new_message",
        )

        return Response(
            {
                "id": new_message.id,
                "message": new_message.message,
                "sender_id": new_message.sender_id,
                "sender_username": new_message.sender.username,
                "created_at": new_message.created_at,
                "is_mine": True,
            },
            status=status.HTTP_201_CREATED,
        )


# 14. List notifications belonging only to the logged-in user
class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = (
            Notification.objects
            .filter(recipient=request.user)
            .select_related("interest", "interest__application")
            .order_by("-created_at")
        )

        data = []

        for item in notifications:
            data.append({
                "id": item.id,
                "interest_id": item.interest_id,
                "idea_title": (
                    item.interest.application.idea_title
                    if item.interest else ""
                ),
                "title": item.title,
                "message": item.message,
                "notification_type": item.notification_type,
                "is_read": item.is_read,
                "created_at": item.created_at,
            })

        unread_count = notifications.filter(is_read=False).count()

        return Response({
            "notifications": data,
            "unread_count": unread_count,
        })


# 15. Mark one of the logged-in user's notifications as read
class NotificationMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        notification = get_object_or_404(
            Notification,
            pk=pk,
            recipient=request.user,
        )

        notification.is_read = True
        notification.save(update_fields=["is_read"])

        return Response({
            "message": "Notification marked as read.",
            "id": notification.id,
            "is_read": notification.is_read,
        })
