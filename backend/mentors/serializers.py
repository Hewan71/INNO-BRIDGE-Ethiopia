
from startups.serializers import StartupApplicationSerializer
from startups.models import StartupApplication

from rest_framework import serializers

from .models import (
    MentorProfile,
    MentorAssignment,
    MentorFeedback,
    MentorDocument,
)


# ==========================================
# MENTOR DOCUMENT SERIALIZER
# ==========================================

class MentorDocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = MentorDocument
        fields = [
            "id",
            "document_type",
            "file",
            "file_url",
            "uploaded_at",
        ]

        read_only_fields = [
            "id",
            "file_url",
            "uploaded_at",
        ]

    def get_file_url(self, obj):
        request = self.context.get("request")

        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)

        return obj.file.url if obj.file else None


# ==========================================
# MENTOR PROFILE SERIALIZER
# ==========================================

class MentorProfileSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )

    documents = MentorDocumentSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = MentorProfile

        fields = [
            "id",
            "user",
            "username",
            "email",
            "full_name",
            "expertise",
            "experience_years",
            "bio",
            "availability",
            "approval_status",
            "created_at",
            "documents",
        ]

        read_only_fields = [
            "id",
            "user",
            "approval_status",
            "created_at",
            "documents",
        ]


# ==========================================
# MENTOR ASSIGNMENT SERIALIZER
# ==========================================

class MentorAssignmentSerializer(serializers.ModelSerializer):

    mentor_name = serializers.CharField(
        source="mentor.full_name",
        read_only=True,
    )

    mentor_email = serializers.EmailField(
        source="mentor.user.email",
        read_only=True,
    )

    startup_name = serializers.CharField(
        source="startup.startup_name",
        read_only=True,
    )

    founder_name = serializers.CharField(
        source="startup.founder_name",
        read_only=True,
    )

    industry = serializers.CharField(
        source="startup.industry",
        read_only=True,
    )

    location = serializers.CharField(
        source="startup.location",
        read_only=True,
    )

    description = serializers.CharField(
        source="startup.description",
        read_only=True,
    )

    contact_email = serializers.EmailField(
        source="startup.contact_email",
        read_only=True,
    )

    website = serializers.URLField(
        source="startup.website",
        read_only=True,
    )

    approved_applications = serializers.SerializerMethodField()

    class Meta:
        model = MentorAssignment

        fields = [
            "id",
            "mentor",
            "mentor_name",
            "mentor_email",
            "startup",
            "startup_name",
            "founder_name",
            "industry",
            "location",
            "description",
            "contact_email",
            "website",
            "approved_applications",
            "status",
            "assigned_at",
        ]

        read_only_fields = [
            "id",
            "assigned_at",
        ]

    def get_approved_applications(self, obj):
        applications = StartupApplication.objects.filter(
            startup=obj.startup,
            status="approved",
        ).order_by("-created_at")

        return StartupApplicationSerializer(
            applications,
            many=True,
        ).data

    def validate(self, data):
        mentor = data.get("mentor")
        startup = data.get("startup")

        if mentor.approval_status != "approved":
            raise serializers.ValidationError(
                "Only approved mentors can be assigned."
            )

        if not mentor.availability:
            raise serializers.ValidationError(
                "This mentor is not available."
            )

        if not startup.applications.filter(
            status="approved"
        ).exists():
            raise serializers.ValidationError(
                "Only startups with an approved application can be assigned."
            )

        if MentorAssignment.objects.filter(
            mentor=mentor,
            startup=startup,
            status="active",
        ).exists():
            raise serializers.ValidationError(
                "This mentor is already assigned to this startup."
            )

        return data


# ==========================================
# MENTOR FEEDBACK SERIALIZER
# ==========================================

class MentorFeedbackSerializer(serializers.ModelSerializer):

    class Meta:
        model = MentorFeedback

        fields = [
            "id",
            "assignment",
            "progress_percentage",
            "feedback",
            "milestone",
            "visible_to_investors",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_progress_percentage(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError(
                "Progress must be between 0 and 100."
            )

        return value
