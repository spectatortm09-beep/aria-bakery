"""Маршруты API заявок."""
from django.urls import path
from .views import CakeOrderCreateView

urlpatterns = [
    path("", CakeOrderCreateView.as_view(), name="order-create"),
]
