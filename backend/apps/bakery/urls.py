"""Маршруты API мастерской тортов."""
from django.urls import path
from .views import BuilderConfigView, CakeEstimateView, CakePortfolioListView

urlpatterns = [
    path("config/", BuilderConfigView.as_view(), name="bakery-config"),
    path("portfolio/", CakePortfolioListView.as_view(), name="bakery-portfolio"),
    path("estimate/", CakeEstimateView.as_view(), name="bakery-estimate"),
]
