from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    AdminInvestorListView,
    AdminUserListView,
    AdminUserStatusView,
    AdminUserDeleteView,
    AccountDeletionRequestView,
    AdminDeletionRequestListView,
    AdminDeletionRequestReviewView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),

    path(
        "admin/investors/",
        AdminInvestorListView.as_view(),
        name="admin-investors",
    ),

    path(
        "admin/users/",
        AdminUserListView.as_view(),
        name="admin-users",
    ),

    path(
        "admin/users/<int:pk>/status/",
        AdminUserStatusView.as_view(),
        name="admin-user-status",
    ),

    path(
        "admin/users/<int:pk>/delete/",
        AdminUserDeleteView.as_view(),
        name="admin-user-delete",
    ),

    path(
        "account-deletion-request/",
        AccountDeletionRequestView.as_view(),
        name="account-deletion-request",
    ),

    path(
        "admin/deletion-requests/",
        AdminDeletionRequestListView.as_view(),
        name="admin-deletion-requests",
    ),

    path(
        "admin/deletion-requests/<int:pk>/review/",
        AdminDeletionRequestReviewView.as_view(),
        name="admin-deletion-request-review",
    ),
]