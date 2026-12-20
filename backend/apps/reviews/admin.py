"""Админка отзывов гостей."""
from django.contrib import admin
from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author_name", "rating", "source", "branch", "highlight_tag", "is_active", "sort_order")
    list_editable = ("is_active", "sort_order")
    list_filter = ("source", "rating", "branch", "is_active")
    search_fields = ("author_name", "text")
