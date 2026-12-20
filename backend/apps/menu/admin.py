"""Админка меню: быстрый стоп-лист и редактирование цен по точкам."""
from django.contrib import admin
from core.admin_mixins import AdminThumbnailMixin
from .models import BranchMenuAvailability, MenuCategory, MenuItem


class BranchAvailabilityInline(admin.TabularInline):
    model = BranchMenuAvailability
    extra = 1
    fields = ("branch", "is_available", "price_override", "note")


@admin.register(MenuCategory)
class MenuCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "group", "badge_text", "sort_order", "is_active")
    list_editable = ("sort_order", "is_active")
    list_filter = ("group", "is_active")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(MenuItem)
class MenuItemAdmin(AdminThumbnailMixin, admin.ModelAdmin):
    list_display = (
        "image_preview",
        "name",
        "category",
        "price",
        "weight_or_volume",
        "availability_kind",
        "is_featured",
        "is_active",
        "sort_order",
    )
    list_editable = ("price", "is_featured", "is_active", "sort_order")
    list_filter = ("category", "availability_kind", "is_featured", "is_active")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = (BranchAvailabilityInline,)
