"""Маршруты API меню."""
from django.urls import path
from .views import MenuCatalogView, MenuItemListView

urlpatterns = [
    path("catalog/", MenuCatalogView.as_view(), name="menu-catalog"),
    path("items/", MenuItemListView.as_view(), name="menu-items"),
]
