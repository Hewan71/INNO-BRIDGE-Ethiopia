
from django.urls import path

from .views import (
    MentorProfileListCreateView,
    ApprovedMentorListView,
    MentorApprovalView,
    MentorAssignmentListCreateView,
    MentorAssignmentStatusView,
    MentorFeedbackListCreateView,
    MentorFeedbackDetailView,
    MyAssignedStartupsView,
    StartupMentorshipView,
    AdminMentorProgressView,
    InvestorMentorshipProgressView,
    MentorDocumentUploadView,
    MentorDocumentDeleteView,
)

urlpatterns = [
    path("profiles/", MentorProfileListCreateView.as_view(), name="mentor-profiles"),
    path("profiles/<int:pk>/approval/", MentorApprovalView.as_view(), name="mentor-approval"),
    path("approved/", ApprovedMentorListView.as_view(), name="approved-mentors"),
    path("assignments/", MentorAssignmentListCreateView.as_view(), name="mentor-assignments"),
    path("assignments/<int:pk>/status/", MentorAssignmentStatusView.as_view(), name="mentor-assignment-status"),
    path("my-assignments/", MyAssignedStartupsView.as_view(), name="my-assigned-startups"),
    path("feedback/", MentorFeedbackListCreateView.as_view(), name="mentor-feedback"),
    path("feedback/<int:pk>/", MentorFeedbackDetailView.as_view(), name="mentor-feedback-detail"),
    path("startup-mentorship/", StartupMentorshipView.as_view(), name="startup-mentorship"),
    path("admin/progress/", AdminMentorProgressView.as_view(), name="admin-mentor-progress"),
    path("investor-progress/", InvestorMentorshipProgressView.as_view(), name="investor-mentorship-progress"),
    path("documents/upload/", MentorDocumentUploadView.as_view(), name="mentor-document-upload"),
    path("documents/<int:pk>/delete/", MentorDocumentDeleteView.as_view(), name="mentor-document-delete"),
]
