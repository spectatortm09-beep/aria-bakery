"""Сериализаторы отзывов."""
from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    source_label = serializers.CharField(source="get_source_display", read_only=True)
    branch_label = serializers.CharField(source="branch.short_label", read_only=True, default="Сеть АриЯ")

    class Meta:
        model = Review
        fields = (
            "id",
            "author_name",
            "rating",
            "source",
            "source_label",
            "text",
            "highlight_tag",
            "published_label",
            "branch_label",
        )
