from rest_framework import serializers
from .models import StartupProfile, StartupApplication


class StartupProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StartupProfile
        fields = [
            "id",
            "user",
            "startup_name",
            "founder_name",
            "industry",
            "location",
            "description",
            "contact_email",
            "website",
        ]
        read_only_fields = ["id", "user"]

class StartupApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = StartupApplication
        fields = [
            "id",
            "startup",
            "idea_title",
            "problem",
            "solution",
            "target_customers",
            "business_model",
            "development_stage",
            "funding_needed",
            "status",
            "rejection_reason",
            "created_at",
        ]
        read_only_fields = [
    "id",
    "startup",
    "status",
    "rejection_reason",
    "created_at",
]

    def validate_idea_title(self, value):
        title = value.strip()

        if not title:
            raise serializers.ValidationError(
                "Idea title cannot be empty."
            )

        request = self.context.get("request")

        # Check duplicates when the request is available.
        if request and request.user.is_authenticated:
            startup = StartupProfile.objects.filter(
                user=request.user
            ).first()

            if startup:
                duplicates = StartupApplication.objects.filter(
                    startup=startup,
                    idea_title__iexact=title,
                )

                # Exclude the current record when editing.
                if self.instance:
                    duplicates = duplicates.exclude(
                        pk=self.instance.pk
                    )

                if duplicates.exists():
                    raise serializers.ValidationError(
                        "You have already submitted an idea with this title. "
                        "Please use a different title."
                    )

        return title

