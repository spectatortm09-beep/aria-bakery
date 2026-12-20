"""Сериализаторы создания и отображения заявок на торты."""
from rest_framework import serializers
from .models import CakeOrder


class CakeOrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=120)
    customer_phone = serializers.CharField(max_length=32)
    customer_telegram = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    event_date = serializers.DateField()
    fulfillment_type = serializers.ChoiceField(choices=CakeOrder.FulfillmentType.choices)
    pickup_branch_slug = serializers.SlugField(required=False, allow_null=True, allow_blank=True, default=None)
    delivery_address = serializers.CharField(max_length=240, required=False, allow_blank=True, default="")
    shape_slug = serializers.SlugField()
    filling_slug = serializers.SlugField()
    decor_slugs = serializers.ListField(child=serializers.SlugField(), required=False, default=list)
    weight_kg = serializers.DecimalField(max_digits=4, decimal_places=1)
    guests_count = serializers.IntegerField(min_value=1, max_value=200, default=10)
    cream_color = serializers.RegexField(r"^#[0-9A-Fa-f]{6}$", default="#F4EFE6")
    drip_style = serializers.ChoiceField(
        choices=("none", "chocolate", "caramel", "berry", "white"),
        default="none",
    )
    inscription_text = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    reference_cake_slug = serializers.SlugField(required=False, allow_null=True, allow_blank=True, default=None)
    reference_image = serializers.ImageField(required=False, allow_null=True, default=None)
    comment = serializers.CharField(max_length=1000, required=False, allow_blank=True, default="")

    def validate_decor_slugs(self, value):
        """Поддержка массива как из JSON, так и из multipart FormData."""
        if isinstance(value, str):
            return [slug.strip() for slug in value.split(",") if slug.strip()]
        return value


class CakeOrderResponseSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    fulfillment_label = serializers.CharField(source="get_fulfillment_type_display", read_only=True)
    shape_name = serializers.CharField(source="shape.name", read_only=True)
    filling_name = serializers.CharField(source="filling.name", read_only=True)
    pickup_branch_label = serializers.CharField(source="pickup_branch.short_label", read_only=True, default=None)
    weight_kg = serializers.FloatField()

    class Meta:
        model = CakeOrder
        fields = (
            "order_number",
            "status",
            "status_label",
            "customer_name",
            "event_date",
            "fulfillment_label",
            "pickup_branch_label",
            "delivery_address",
            "shape_name",
            "filling_name",
            "weight_kg",
            "estimated_min",
            "estimated_max",
            "notification_sent",
            "created_at",
        )
