"""Настройка админки для точек сети «АриЯ»."""
from django.contrib import admin
from core.admin_mixins import AdminThumbnailMixin
from .models import Branch


@admin.register(Branch)
class BranchAdmin(AdminThumbnailMixin, admin.ModelAdmin):
    list_display = (
        "image_preview",
        "name",
        "format_type",
        "phone",
        "working_hours",
        "rating",
        "is_cake_pickup_available",
        "is_active",
        "sort_order",
    )
    list_editable = ("working_hours", "is_cake_pickup_available", "is_active", "sort_order")
    list_filter = ("format_type", "is_active", "is_cake_pickup_available")
    search_fields = ("name", "address", "phone")
    prepopulated_fields = {"slug": ("short_label",)}
