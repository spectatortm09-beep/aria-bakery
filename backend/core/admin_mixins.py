"""Общие миксины для наглядной работы с изображениями в Django Admin."""
from django.utils.html import format_html


class AdminThumbnailMixin:
    """Добавляет компактный предпросмотр изображения в список записей админки."""

    thumbnail_field_name = "image"

    def image_preview(self, obj) -> str:
        """Рендерит миниатюру 56x56 или прочерк, если файл не загружен."""
        field = getattr(obj, self.thumbnail_field_name, None)
        if field and getattr(field, "url", None):
            return format_html(
                '<img src="{}" style="width:56px;height:56px;object-fit:cover;'
                'border-radius:8px;border:1px solid #d7cfc2;" />',
                field.url,
            )
        return "—"

    image_preview.short_description = "Фото"
