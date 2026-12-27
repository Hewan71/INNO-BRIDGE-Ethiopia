from django.db.models import Count, OuterRef, Subquery
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import InvestorInterest, InvestorStartupMessage


def user_is_admin(user):
    return (
        getattr(user, "role", None) == "admin"
        or user.is_staff
    )


# Admin can see all accepted investor-startup connections.
class AdminConversationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not user_is_admin(request.user):
            return Response(
                {"error": "Only administrators can view conversations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        latest_message = (
            InvestorStartupMessage.objects
            .filter(interest_id=OuterRef("pk"))
            .order_by("-created_at", "-id")
        )

        conversations = (
            InvestorInterest.objects
            .filter(status="accepted")
            .select_related(
                "investor",
                "application",
                "application__startup",
            )
            .annotate(message_count=Count("messages"))
            .annotate(
                latest_message_text=Subquery(
                    latest_message.values("message")[:1]
                ),
                latest_message_at=Subquery(
                    latest_message.values("created_at")[:1]
                ),
            )
            .order_by("-created_at")
        )

        results = []

        for interest in conversations:
            investor = interest.investor

            investor_name = (
                f"{investor.first_name} {investor.last_name}".strip()
                or investor.username
            )

            results.append({
                "id": interest.id,
                "idea_title": interest.application.idea_title,
                "startup_name": (
                    interest.application.startup.startup_name
                ),
                "investor_name": investor_name,
                "investor_username": investor.username,
                "investor_email": investor.email,
                "status": interest.status,
                "message_count": interest.message_count,
                "latest_message": (
                    interest.latest_message_text or ""
                ),
                "latest_message_at": interest.latest_message_at,
                "created_at": interest.created_at,
            })

        return Response(results)


# Admin can read messages in one accepted conversation.
class AdminConversationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        if not user_is_admin(request.user):
            return Response(
                {"error": "Only administrators can read conversations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        interest = get_object_or_404(
            InvestorInterest.objects.select_related(
                "investor",
                "application",
                "application__startup",
            ),
            pk=pk,
            status="accepted",
        )

        investor = interest.investor
        startup = interest.application.startup

        investor_name = (
            f"{investor.first_name} {investor.last_name}".strip()
            or investor.username
        )

        messages = (
            InvestorStartupMessage.objects
            .filter(interest=interest)
            .select_related("sender")
            .order_by("created_at", "id")
        )

        message_data = [
            {
                "id": item.id,
                "message": item.message,
                "sender_id": item.sender_id,
                "sender_username": item.sender.username,
                "sender_name": (
                    f"{item.sender.first_name} "
                    f"{item.sender.last_name}".strip()
                    or item.sender.username
                ),
                "created_at": item.created_at,
            }
            for item in messages
        ]

        return Response({
            "id": interest.id,
            "idea_title": interest.application.idea_title,
            "startup_name": startup.startup_name,
            "investor_name": investor_name,
            "investor_username": investor.username,
            "investor_email": investor.email,
            "status": interest.status,
            "messages": message_data,
        })