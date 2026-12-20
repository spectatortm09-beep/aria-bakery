"""Модель отзыва гостя с привязкой к источнику и точке."""
from django.db import models
from core.models import OrderedModel, TimeStampedModel
from apps.branches.models import Branch


class Review(TimeStampedModel, OrderedModel):
    """Живой отзыв с Яндекс.Карт, 2ГИС или Telegram."""

    class SourceType(models.TextChoices):
        YANDEX = "yandex", "Яндекс.Карты"
        TWOGIS = "2gis", "2ГИС"
        TELEGRAM = "telegram", "Telegram"
        INSTAGRAM = "instagram", "Instagram"

    author_name = models.CharField("Имя автора", max_length=100)
    rating = models.PositiveSmallIntegerField("Оценка (1–5)", default=5)
    source = models.CharField(
        "Источник",
        max_length=20,
        choices=SourceType.choices,
        default=SourceType.YANDEX,
    )
    text = models.TextField("Текст отзыва")
    highlight_tag = models.CharField("Короткий тег (кофе, торт и т.п.)", max_length=60, blank=True)
    published_label = models.CharField("Подпись даты", max_length=60, blank=True)
    branch = models.ForeignKey(
        Branch,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviews",
        verbose_name="Точка",
    )

    class Meta(OrderedModel.Meta):
        verbose_name = "Отзыв"
        verbose_name_plural = "Отзывы"

    def __str__(self) -> str:
        return f"{self.author_name} ({self.rating}/5, {self.get_source_display()})"
