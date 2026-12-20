"""Сериализаторы меню и категорий с учётом цен и наличия на точке."""
from rest_framework import serializers
from core.media_helpers import SeedMediaResolver
from .models import BranchMenuAvailability, MenuCategory, MenuItem


class MenuCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuCategory
        fields = ("id", "slug", "name", "group", "subtitle", "badge_text")


class BranchAvailabilitySerializer(serializers.ModelSerializer):
    branch_slug = serializers.CharField(source="branch.slug", read_only=True)
    branch_label = serializers.CharField(source="branch.short_label", read_only=True)
    effective_price = serializers.IntegerField(read_only=True)

    class Meta:
        model = BranchMenuAvailability
        fields = ("branch_slug", "branch_label", "is_available", "effective_price", "note")


class MenuItemSerializer(serializers.ModelSerializer):
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    availability_label = serializers.CharField(
        source="get_availability_kind_display",
        read_only=True,
    )
    image_url = serializers.SerializerMethodField()
    expected_image_filename = serializers.SerializerMethodField()
    branch_status = BranchAvailabilitySerializer(
        source="branch_availabilities",
        many=True,
        read_only=True,
    )
    display_price = serializers.SerializerMethodField()
    is_available_here = serializers.SerializerMethodField()
    branch_note = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = (
            "id",
            "slug",
            "name",
            "description",
            "price",
            "display_price",
            "weight_or_volume",
            "category_slug",
            "category_name",
            "availability_kind",
            "availability_label",
            "tags",
            "is_featured",
            "is_available_here",
            "branch_note",
            "image_url",
            "expected_image_filename",
            "branch_status",
        )

    def _find_branch_availability(self, obj: MenuItem) -> BranchMenuAvailability | None:
        branch_slug = self.context.get("branch_slug")
        if not branch_slug:
            return None
        for entry in obj.branch_availabilities.all():
            if entry.branch.slug == branch_slug:
                return entry
        return None

    def get_display_price(self, obj: MenuItem) -> int:
        entry = self._find_branch_availability(obj)
        return entry.effective_price if entry else obj.price

    def get_is_available_here(self, obj: MenuItem) -> bool:
        entry = self._find_branch_availability(obj)
        if entry is None:
            return any(a.is_available for a in obj.branch_availabilities.all())
        return entry.is_available

    def get_branch_note(self, obj: MenuItem) -> str:
        entry = self._find_branch_availability(obj)
        return entry.note if entry else ""

    def get_image_url(self, obj: MenuItem) -> str | None:
        request = self.context.get("request")
        if obj.image:
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return SeedMediaResolver.resolve_seed_url("menu", obj.slug, request=request)

    def get_expected_image_filename(self, obj: MenuItem) -> str:
        return SeedMediaResolver.expected_filename("menu", obj.slug)
