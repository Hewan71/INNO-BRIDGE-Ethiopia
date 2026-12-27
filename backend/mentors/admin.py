from django.contrib import admin
from .models import (
    MentorProfile,
    MentorAssignment,
    MentorFeedback,
)


@admin.register(MentorProfile)
class MentorProfileAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "expertise",
        "experience_years",
        "approval_status",
        "availability",
    )
    list_filter = ("approval_status", "availability")
    search_fields = ("full_name", "expertise")


@admin.register(MentorAssignment)
class MentorAssignmentAdmin(admin.ModelAdmin):
    list_display = ("mentor", "startup", "status", "assigned_at")
    list_filter = ("status",)
    search_fields = (
        "mentor__full_name",
        "startup__startup_name",
    )


@admin.register(MentorFeedback)
class MentorFeedbackAdmin(admin.ModelAdmin):
    list_display = (
        "assignment",
        "progress_percentage",
        "milestone",
        "created_at",
    )
    list_filter = ("progress_percentage",)
    search_fields = ("feedback", "milestone")