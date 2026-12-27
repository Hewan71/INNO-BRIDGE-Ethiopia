
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models

from startups.models import StartupProfile


class MentorProfile(models.Model):
    APPROVAL_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_profile",
    )

    full_name = models.CharField(max_length=150)
    expertise = models.CharField(max_length=200)
    experience_years = models.PositiveIntegerField(default=0)
    bio = models.TextField(blank=True)
    availability = models.BooleanField(default=True)

    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_CHOICES,
        default="pending",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name

class MentorDocument(models.Model):
    DOCUMENT_TYPES = [
        ("cv", "CV"),
        ("certificate", "Certificate"),
    ]

    mentor = models.ForeignKey(
        MentorProfile,
        on_delete=models.CASCADE,
        related_name="documents",
    )

    document_type = models.CharField(
        max_length=20,
        choices=DOCUMENT_TYPES,
    )

    file = models.FileField(
        upload_to="mentor_documents/",
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.mentor.full_name} - {self.document_type}"

class MentorAssignment(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("completed", "Completed"),
    ]

    mentor = models.ForeignKey(
        MentorProfile,
        on_delete=models.CASCADE,
        related_name="assignments",
    )

    startup = models.ForeignKey(
        StartupProfile,
        on_delete=models.CASCADE,
        related_name="mentor_assignments",
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="active",
    )

    assigned_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.mentor.full_name} → {self.startup.startup_name}"


class MentorFeedback(models.Model):
    assignment = models.ForeignKey(
        MentorAssignment,
        on_delete=models.CASCADE,
        related_name="feedback_entries",
    )

    progress_percentage = models.PositiveIntegerField(
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    feedback = models.TextField()

    milestone = models.CharField(
        max_length=200,
        blank=True,
    )

    # Allow mentors to choose which updates investors can see
    visible_to_investors = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return (
            f"{self.assignment} - "
            f"{self.progress_percentage}% progress"
        )
