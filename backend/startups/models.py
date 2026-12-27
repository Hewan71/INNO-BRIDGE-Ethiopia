
from django.conf import settings
from django.db import models


class StartupProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="startup_profile",
    )

    startup_name = models.CharField(max_length=150)
    founder_name = models.CharField(max_length=150)
    industry = models.CharField(max_length=100)
    location = models.CharField(max_length=100)
    description = models.TextField()
    contact_email = models.EmailField()
    website = models.URLField(blank=True)

    def __str__(self):
        return self.startup_name


class StartupApplication(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    startup = models.ForeignKey(
        StartupProfile,
        on_delete=models.CASCADE,
        related_name="applications",
    )

    idea_title = models.CharField(max_length=200)
    problem = models.TextField()
    solution = models.TextField()
    target_customers = models.TextField()
    business_model = models.TextField()
    development_stage = models.CharField(max_length=100)

    funding_needed = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    rejection_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.idea_title


class InvestorInterest(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("declined", "Declined"),
    ]

    investor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="startup_interests",
    )

    application = models.ForeignKey(
        StartupApplication,
        on_delete=models.CASCADE,
        related_name="investor_interests",
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["investor", "application"],
                name="unique_investor_startup_interest",
            ),
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.investor} - {self.application.idea_title}"


class InvestorStartupMessage(models.Model):
    interest = models.ForeignKey(
        InvestorInterest,
        on_delete=models.CASCADE,
        related_name="messages",
    )

    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_startup_messages",
    )

    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Message from {self.sender.username}"


class Notification(models.Model):
    NOTIFICATION_TYPES = [
        ("investor_interest", "New Investor Interest"),
        ("connection_accepted", "Connection Accepted"),
        ("new_message", "New Message"),
    ]

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    interest = models.ForeignKey(
        InvestorInterest,
        on_delete=models.CASCADE,
        related_name="notifications",
        null=True,
        blank=True,
    )

    title = models.CharField(max_length=200)
    message = models.TextField()

    notification_type = models.CharField(
        max_length=30,
        choices=NOTIFICATION_TYPES,
    )

    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - {self.recipient.username}"
