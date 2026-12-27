from django.urls import path

from .views import (
    StartupProfileListCreateView,
    StartupApplicationListCreateView,
    AdminStatsView,
    PendingApplicationsView,
    ApplicationReviewView,
    AllApplicationsView,
    ApprovedStartupsView,
    InvestorInterestCreateView,
    MyInvestorInterestsView,
    AdminInvestorInterestsView,
    AdminInvestorInterestReviewView,
    StartupInvestorRequestsView,
    InvestorStartupMessagesView,
    NotificationListView,
   NotificationMarkReadView,
)

from .admin_conversations import (
    AdminConversationListView,
    AdminConversationDetailView,
)


urlpatterns = [
    # Startup profiles
    path(
        "profiles/",
        StartupProfileListCreateView.as_view(),
        name="startup-profiles",
    ),

    # Startup applications
    path(
        "applications/",
        StartupApplicationListCreateView.as_view(),
        name="startup-applications",
    ),

    # Admin dashboard statistics
    path(
        "admin-stats/",
        AdminStatsView.as_view(),
        name="admin-stats",
    ),

    # Applications waiting for review
    path(
        "pending-applications/",
        PendingApplicationsView.as_view(),
        name="pending-applications",
    ),

    # Approve or reject a specific application
    path(
        "applications/<int:pk>/review/",
        ApplicationReviewView.as_view(),
        name="application-review",
    ),

    # All applications for admin management
    path(
        "all-applications/",
        AllApplicationsView.as_view(),
        name="all-applications",
    ),

    # Approved startup ideas for investors
    path(
        "approved/",
        ApprovedStartupsView.as_view(),
        name="approved-startups",
    ),

    # Investor expresses interest in an approved idea
    path(
        "applications/<int:pk>/interest/",
        InvestorInterestCreateView.as_view(),
        name="investor-interest-create",
    ),

    # Investor views their own interests
    path(
        "my-interests/",
        MyInvestorInterestsView.as_view(),
        name="my-investor-interests",
    ),

    # Admin views investor connection requests
    path(
        "admin/interests/",
        AdminInvestorInterestsView.as_view(),
        name="admin-investor-interests",
    ),

    # Admin accepts or declines a connection request
    path(
        "admin/interests/<int:pk>/review/",
        AdminInvestorInterestReviewView.as_view(),
        name="admin-investor-interest-review",
    ),

    # Startup views its investor connection requests
    path(
        "my-investor-requests/",
        StartupInvestorRequestsView.as_view(),
        name="startup-investor-requests",
    ),

    # Investor and startup read/send messages
    path(
        "interests/<int:pk>/messages/",
        InvestorStartupMessagesView.as_view(),
        name="investor-startup-messages",
    ),

    # Admin views all accepted conversations
    path(
        "admin/conversations/",
        AdminConversationListView.as_view(),
        name="admin-conversation-list",
    ),

    # Admin reads one accepted conversation
    path(
        "admin/conversations/<int:pk>/",
        AdminConversationDetailView.as_view(),
        name="admin-conversation-detail",
    ),
    path("notifications/", NotificationListView.as_view(), name="notifications"),
path(
    "notifications/<int:pk>/read/",
    NotificationMarkReadView.as_view(),
    name="notification-mark-read",
),
]