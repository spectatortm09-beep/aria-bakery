"""Админка мастерской тортов (форматы, начинки, декор, галерея)."""
from django.contrib import admin
from core.admin_mixins import AdminThumbnailMixin
from .models import CakeDecorOption, CakeFilling, CakePortfolioItem, CakeShape


@admin.register(CakeShape)
class CakeShapeAdmin(admin.ModelAdmin):
    list_display = ("name", "shape_key", "tiers", "min_weight_kg", "max_weight_kg", "price_multiplier", "is_active", "sort_order")
    list_editable = ("price_multiplier", "is_active", "sort_order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(CakeFilling)
class CakeFillingAdmin(AdminThumbnailMixin, admin.ModelAdmin):
    list_display = ("image_preview", "name", "flavor_profile", "price_per_kg", "is_popular", "is_active", "sort_order")
    list_editable = ("price_per_kg", "is_popular", "is_active", "sort_order")
    list_filter = ("is_popular", "is_active")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(CakeDecorOption)
class CakeDecorOptionAdmin(admin.ModelAdmin):
    list_display = ("name", "decor_key", "price", "is_default", "is_active", "sort_order")
    list_editable = ("price", "is_default", "is_active", "sort_order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(CakePortfolioItem)
class CakePortfolioItemAdmin(AdminThumbnailMixin, admin.ModelAdmin):
    list_display = ("image_preview", "name", "occasion", "filling", "weight_kg", "approximate_price", "is_featured", "is_active", "sort_order")
    list_editable = ("approximate_price", "is_featured", "is_active", "sort_order")
    list_filter = ("occasion", "is_featured", "is_active")
    search_fields = ("name", "description")
    filter_horizontal = ("suggested_decor",)
    prepopulated_fields = {"slug": ("name",)}
