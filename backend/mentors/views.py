
from django.shortcuts import get_object_or_404
from startups.models import InvestorInterest

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import MultiPartParser, FormParser

from .models import (
    MentorProfile,
    MentorAssignment,
    MentorFeedback,
    MentorDocument,
)

from .serializers import (
    MentorProfileSerializer,
    MentorAssignmentSerializer,
    MentorFeedbackSerializer,
    MentorDocumentSerializer,
)


def is_admin(user):
    return (
        getattr(user, "role", None) == "admin"
        or user.is_staff
    )


# 1. List and create mentor profiles
class MentorProfileListCreateView(generics.ListCreateAPIView):
    serializer_class = MentorProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return MentorProfile.objects.select_related(
                "user"
            ).prefetch_related(
                "documents"
            ).all().order_by("-created_at")

        if getattr(user, "role", None) == "mentor":
            return MentorProfile.objects.filter(
                user=user
            ).select_related(
                "user"
            ).prefetch_related(
                "documents"
            )

        return MentorProfile.objects.none()

    def perform_create(self, serializer):
        user = self.request.user

        if getattr(user, "role", None) != "mentor":
            raise PermissionDenied(
                "Only mentor accounts can create mentor profiles."
            )

        if MentorProfile.objects.filter(user=user).exists():
            raise PermissionDenied(
                "You already have a mentor profile."
            )

        serializer.save(
            user=user,
            approval_status="pending",
        )


# 2. Mentor uploads CV and certificates
class MentorDocumentUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if getattr(request.user, "role", None) != "mentor":
            raise PermissionDenied(
                "Only mentors can upload documents."
            )

        mentor = get_object_or_404(
            MentorProfile,
            user=request.user,
        )

        document_type = request.data.get("document_type")
        uploaded_file = request.FILES.get("file")

        if document_type not in ["cv", "certificate"]:
            return Response(
                {
                    "error": "Document type must be cv or certificate."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not uploaded_file:
            return Response(
                {"error": "Please select a file."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        allowed_types = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "image/jpeg",
            "image/png",
        ]

        if uploaded_file.content_type not in allowed_types:
            return Response(
                {
                    "error": (
                        "Only PDF, DOC, DOCX, JPG and PNG files are allowed."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if uploaded_file.size > 10 * 1024 * 1024:
            return Response(
                {"error": "Maximum file size is 10 MB."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Each mentor should have only one CV.
        # They can upload multiple certificates.
        if document_type == "cv":
            old_documents = MentorDocument.objects.filter(
                mentor=mentor,
                document_type="cv",
            )

            for old_document in old_documents:
                if old_document.file:
                    old_document.file.delete(save=False)

            old_documents.delete()

        document = MentorDocument.objects.create(
            mentor=mentor,
            document_type=document_type,
            file=uploaded_file,
        )

        return Response(
            MentorDocumentSerializer(
                document,
                context={"request": request},
            ).data,
            status=status.HTTP_201_CREATED,
        )


# 3. List approved and available mentors
class ApprovedMentorListView(generics.ListAPIView):
    serializer_class = MentorProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return MentorProfile.objects.filter(
            approval_status="approved",
            availability=True,
        ).select_related("user")


# 4. Admin approves or rejects mentors
class MentorApprovalView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_admin(request.user):
            return Response(
                {"error": "Only administrators can review mentors."},
                status=status.HTTP_403_FORBIDDEN,
            )

        mentor = get_object_or_404(
            MentorProfile.objects.prefetch_related("documents"),
            pk=pk,
        )

        decision = request.data.get("approval_status")

        if decision not in ["approved", "rejected"]:
            return Response(
                {
                    "error": (
                        "Approval status must be approved or rejected."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Require a CV and at least one certificate before approval.
        if decision == "approved":
            has_cv = mentor.documents.filter(
                document_type="cv"
            ).exists()

            has_certificate = mentor.documents.filter(
                document_type="certificate"
            ).exists()

            if not has_cv or not has_certificate:
                return Response(
                    {
                        "error": (
                            "Mentor must upload a CV and at least "
                            "one certificate before approval."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        mentor.approval_status = decision

        if decision == "rejected":
            mentor.availability = False

        mentor.save()

        return Response(
            MentorProfileSerializer(
                mentor,
                context={"request": request},
            ).data
        )


# 5. Admin lists and creates mentor assignments
class MentorAssignmentListCreateView(generics.ListCreateAPIView):
    serializer_class = MentorAssignmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_admin(self.request.user):
            raise PermissionDenied(
                "Only administrators can manage all assignments."
            )

        return MentorAssignment.objects.select_related(
            "mentor",
            "mentor__user",
            "startup",
        ).all().order_by("-assigned_at")


# 6. Admin updates assignment status
class MentorAssignmentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_admin(request.user):
            return Response(
                {"error": "Only administrators can update assignments."},
                status=status.HTTP_403_FORBIDDEN,
            )

        assignment = get_object_or_404(
            MentorAssignment,
            pk=pk,
        )

        status_value = request.data.get("status")

        if status_value not in ["active", "completed"]:
            return Response(
                {"error": "Status must be active or completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        assignment.status = status_value
        assignment.save(update_fields=["status"])

        return Response(
            MentorAssignmentSerializer(assignment).data
        )


# 7. Mentor sees their own assigned startups
class MyAssignedStartupsView(generics.ListAPIView):
    serializer_class = MentorAssignmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) != "mentor":
            return MentorAssignment.objects.none()

        return MentorAssignment.objects.filter(
            mentor__user=user
        ).select_related(
            "mentor",
            "mentor__user",
            "startup",
        ).order_by("-assigned_at")


# 8. Mentors submit and list their feedback
class MentorFeedbackListCreateView(generics.ListCreateAPIView):
    serializer_class = MentorFeedbackSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = MentorFeedback.objects.select_related(
            "assignment",
            "assignment__mentor",
            "assignment__startup",
        )

        if is_admin(user):
            return queryset.all()

        if getattr(user, "role", None) == "mentor":
            return queryset.filter(
                assignment__mentor__user=user
            )

        if getattr(user, "role", None) == "startup":
            return queryset.filter(
                assignment__startup__user=user
            )

        return queryset.none()

    def perform_create(self, serializer):
        user = self.request.user

        if getattr(user, "role", None) != "mentor":
            raise PermissionDenied(
                "Only mentors can submit progress and feedback."
            )

        assignment_id = self.request.data.get("assignment")

        if not assignment_id:
            raise PermissionDenied(
                "An assignment is required."
            )

        assignment = get_object_or_404(
            MentorAssignment,
            pk=assignment_id,
            mentor__user=user,
            status="active",
        )

        serializer.save(assignment=assignment)


# 9. Mentor edits their own feedback
class MentorFeedbackDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = MentorFeedbackSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return MentorFeedback.objects.all()

        if getattr(user, "role", None) == "mentor":
            return MentorFeedback.objects.filter(
                assignment__mentor__user=user
            )

        return MentorFeedback.objects.none()


# 10. Startup sees its own mentor assignments and progress
class StartupMentorshipView(generics.ListAPIView):
    serializer_class = MentorAssignmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) != "startup":
            return MentorAssignment.objects.none()

        return MentorAssignment.objects.filter(
            startup__user=user
        ).select_related(
            "mentor",
            "mentor__user",
            "startup",
        ).prefetch_related(
            "feedback_entries"
        ).order_by("-assigned_at")

    def list(self, request, *args, **kwargs):
        assignments = self.get_queryset()

        results = []

        for assignment in assignments:
            latest = assignment.feedback_entries.order_by(
                "-created_at"
            ).first()

            results.append({
                "assignment_id": assignment.id,
                "mentor_name": assignment.mentor.full_name,
                "mentor_email": assignment.mentor.user.email,
                "expertise": assignment.mentor.expertise,
                "startup_name": assignment.startup.startup_name,
                "assignment_status": assignment.status,
                "progress_percentage": (
                    latest.progress_percentage if latest else 0
                ),
                "milestone": latest.milestone if latest else "",
                "feedback": latest.feedback if latest else "",
                "feedback_created_at": (
                    latest.created_at if latest else None
                ),
            })

        return Response(results)


# 11. Admin monitors all mentor progress
class AdminMentorProgressView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response(
                {"error": "Only administrators can view mentor progress."},
                status=status.HTTP_403_FORBIDDEN,
            )

        assignments = (
            MentorAssignment.objects
            .select_related(
                "mentor",
                "mentor__user",
                "startup",
            )
            .prefetch_related("feedback_entries")
            .order_by("-assigned_at")
        )

        results = []

        for assignment in assignments:
            latest = assignment.feedback_entries.order_by(
                "-created_at"
            ).first()

            results.append({
                "assignment_id": assignment.id,
                "mentor_name": assignment.mentor.full_name,
                "mentor_email": assignment.mentor.user.email,
                "startup_name": assignment.startup.startup_name,
                "industry": assignment.startup.industry,
                "assignment_status": assignment.status,
                "progress_percentage": (
                    latest.progress_percentage if latest else 0
                ),
                "milestone": latest.milestone if latest else "",
                "feedback": latest.feedback if latest else "",
                "feedback_created_at": (
                    latest.created_at if latest else None
                ),
            })

        return Response(results)


# 12. Investors see shared progress for startups they are interested in
class InvestorMentorshipProgressView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "role", None) != "investor":
            return Response(
                {"error": "Only investors can view this progress."},
                status=status.HTTP_403_FORBIDDEN,
            )

        startup_ids = InvestorInterest.objects.filter(
            investor=request.user,
            status__in=["pending", "accepted"],
        ).values_list(
            "application__startup_id",
            flat=True,
        ).distinct()

        assignments = (
            MentorAssignment.objects
            .filter(startup_id__in=startup_ids)
            .select_related(
                "mentor",
                "startup",
            )
            .prefetch_related("feedback_entries")
            .order_by("-assigned_at")
        )

        results = []

        for assignment in assignments:
            latest = (
                assignment.feedback_entries
                .filter(visible_to_investors=True)
                .order_by("-created_at")
                .first()
            )

            results.append({
                "assignment_id": assignment.id,
                "startup_name": assignment.startup.startup_name,
                "industry": assignment.startup.industry,
                "location": assignment.startup.location,
                "mentor_name": assignment.mentor.full_name,
                "expertise": assignment.mentor.expertise,
                "assignment_status": assignment.status,
                "progress_percentage": (
                    latest.progress_percentage if latest else 0
                ),
                "milestone": latest.milestone if latest else "",
                "feedback": latest.feedback if latest else "",
                "feedback_created_at": (
                    latest.created_at if latest else None
                ),
            })

        return Response(results)


class MentorDocumentDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if getattr(request.user, "role", None) != "mentor":
            raise PermissionDenied(
                "Only mentors can delete their own documents."
            )

        document = get_object_or_404(
            MentorDocument,
            pk=pk,
            mentor__user=request.user,
        )

        # Delete the actual uploaded file.
        document.file.delete(save=False)

        # Delete its database record.
        document.delete()

        return Response(
            {"message": "Document deleted successfully."},
            status=status.HTTP_204_NO_CONTENT,
        )
