"""Маршруты API филиалов."""
from django.urls import path
from .views import BranchDetailView, BranchListView

urlpatterns = [
    path("", BranchListView.as_view(), name="branch-list"),
    path("<slug:slug>/", BranchDetailView.as_view(), name="branch-detail"),
]
