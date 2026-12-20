"""Сериализаторы справочников конструктора, галереи и калькулятора цен."""
from rest_framework import serializers
from core.media_helpers import SeedMediaResolver
from .models import CakeDecorOption, CakeFilling, CakePortfolioItem, CakeShape


class CakeShapeSerializer(serializers.ModelSerializer):
    min_weight_kg = serializers.FloatField()
    max_weight_kg = serializers.FloatField()
    default_weight_kg = serializers.FloatField()
    weight_step_kg = serializers.FloatField()
    price_multiplier = serializers.FloatField()

    class Meta:
        model = CakeShape
        fields = (
            "id",
            "slug",
            "name",
            "shape_key",
            "subtitle",
            "min_weight_kg",
            "max_weight_kg",
            "default_weight_kg",
            "weight_step_kg",
            "tiers",
            "servings_per_kg",
            "price_multiplier",
        )


class CakeFillingSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = CakeFilling
        fields = (
            "id",
            "slug",
            "name",
            "flavor_profile",
            "description",
            "price_per_kg",
            "sponge_color",
            "cream_color",
            "accent_color",
            "tags",
            "is_popular",
            "image_url",
        )

    def get_image_url(self, obj: CakeFilling) -> str | None:
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url if obj.image else None


class CakeDecorOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CakeDecorOption
        fields = ("id", "slug", "name", "decor_key", "description", "price", "is_default")


class CakePortfolioItemSerializer(serializers.ModelSerializer):
    occasion_label = serializers.CharField(source="get_occasion_display", read_only=True)
    weight_kg = serializers.FloatField()
    shape_slug = serializers.CharField(source="shape.slug", read_only=True, default="round")
    filling_slug = serializers.CharField(source="filling.slug", read_only=True, default="")
    filling_name = serializers.CharField(source="filling.name", read_only=True, default="")
    suggested_decor_slugs = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    cutaway_image_url = serializers.SerializerMethodField()
    expected_cutaway_filename = serializers.SerializerMethodField()

    class Meta:
        model = CakePortfolioItem
        fields = (
            "id",
            "slug",
            "name",
            "occasion",
            "occasion_label",
            "description",
            "weight_kg",
            "approximate_price",
            "default_cream_color",
            "default_drip_style",
            "default_inscription",
            "shape_slug",
            "filling_slug",
            "filling_name",
            "suggested_decor_slugs",
            "image_url",
            "cutaway_image_url",
            "expected_cutaway_filename",
            "is_featured",
        )

    def get_suggested_decor_slugs(self, obj: CakePortfolioItem) -> list[str]:
        return [decor.slug for decor in obj.suggested_decor.all()]

    def get_image_url(self, obj: CakePortfolioItem) -> str | None:
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url if obj.image else None

    def get_cutaway_image_url(self, obj: CakePortfolioItem) -> str | None:
        request = self.context.get("request")
        if obj.cutaway_image:
            return request.build_absolute_uri(obj.cutaway_image.url) if request else obj.cutaway_image.url
        return SeedMediaResolver.resolve_seed_url("cutaway", obj.slug, request=request)

    def get_expected_cutaway_filename(self, obj: CakePortfolioItem) -> str:
        return SeedMediaResolver.expected_filename("cutaway", obj.slug)


class CakeEstimateRequestSerializer(serializers.Serializer):
    shape_slug = serializers.SlugField()
    filling_slug = serializers.SlugField()
    weight_kg = serializers.DecimalField(max_digits=4, decimal_places=1)
    decor_slugs = serializers.ListField(child=serializers.SlugField(), required=False, default=list)
    fulfillment_type = serializers.ChoiceField(
        choices=("pickup", "delivery_georgievsk", "delivery_kmv"),
        default="pickup",
    )
