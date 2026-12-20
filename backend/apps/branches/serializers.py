"""Сериализаторы API филиалов."""
from rest_framework import serializers
from .models import Branch


class BranchSerializer(serializers.ModelSerializer):
    """Полное представление филиала для переключателя точек и блока контактов."""

    format_label = serializers.CharField(source="get_format_type_display", read_only=True)
    image_url = serializers.SerializerMethodField()
    secondary_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Branch
        fields = (
            "id",
            "slug",
            "name",
            "short_label",
            "format_type",
            "format_label",
            "address",
            "landmark",
            "phone",
            "working_hours",
            "tagline",
            "description",
            "features",
            "seats_count",
            "average_check",
            "rating",
            "yandex_maps_url",
            "twogis_url",
            "telegram_url",
            "instagram_handle",
            "latitude",
            "longitude",
            "image_url",
            "secondary_image_url",
            "is_cake_pickup_available",
        )

    def get_image_url(self, obj: Branch) -> str | None:
        """Возвращает абсолютный URL основного фото интерьера точки."""
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url if obj.image else None

    def get_secondary_image_url(self, obj: Branch) -> str | None:
        """Возвращает абсолютный URL второго фото интерьера/атмосферы точки."""
        request = self.context.get("request")
        if obj.secondary_image and request:
            return request.build_absolute_uri(obj.secondary_image.url)
        return obj.secondary_image.url if obj.secondary_image else None
