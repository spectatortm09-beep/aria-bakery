"""Модели категорий, позиций меню и их наличия по конкретным точкам."""
from django.db import models
from core.models import SluggedNamedModel, TimeStampedModel
from apps.branches.models import Branch


class MenuCategory(SluggedNamedModel):
    """Раздел меню: витрина, кофе, завтраки, основная кухня, сезонное."""

    class SectionGroup(models.TextChoices):
        PASTRY = "pastry", "Витрина и сладости"
        DRINKS = "drinks", "Кофе и напитки"
        KITCHEN = "kitchen", "Кухня и завтраки"

    group = models.CharField(
        "Группа раздела",
        max_length=20,
        choices=SectionGroup.choices,
        default=SectionGroup.PASTRY,
    )
    subtitle = models.CharField("Короткий комментарий", max_length=180, blank=True)
    badge_text = models.CharField("Пометка раздела", max_length=60, blank=True)

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Категория меню"
        verbose_name_plural = "Категории меню"


class MenuItem(SluggedNamedModel):
    """Позиция меню или десерт с витрины."""

    class AvailabilityKind(models.TextChoices):
        SHOWCASE = "showcase", "Обычно на витрине"
        TO_ORDER = "to_order", "Готовим с нуля / кухня"
        PREORDER = "preorder", "Под предзаказ"
        SEASONAL = "seasonal", "Сезонный хит"

    category = models.ForeignKey(
        MenuCategory,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name="Категория",
    )
    description = models.TextField("Описание", blank=True)
    price = models.PositiveIntegerField("Базовая цена (₽)")
    weight_or_volume = models.CharField("Вес / объём", max_length=40, blank=True)
    availability_kind = models.CharField(
        "Формат доступности",
        max_length=20,
        choices=AvailabilityKind.choices,
        default=AvailabilityKind.SHOWCASE,
    )
    tags = models.JSONField("Метки (хит, не приторно, ПП и т.п.)", default=list, blank=True)
    image = models.ImageField("Фото", upload_to="menu/", blank=True, null=True)
    is_featured = models.BooleanField("Показывать в избранном", default=False)
    branches = models.ManyToManyField(
        Branch,
        through="BranchMenuAvailability",
        related_name="menu_items",
        verbose_name="Доступно на точках",
    )

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Позиция меню"
        verbose_name_plural = "Позиции меню"


class BranchMenuAvailability(TimeStampedModel):
    """Связь позиции меню с точкой: своя цена, стоп-лист и пометка витрины."""

    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name="menu_availabilities",
        verbose_name="Точка",
    )
    item = models.ForeignKey(
        MenuItem,
        on_delete=models.CASCADE,
        related_name="branch_availabilities",
        verbose_name="Позиция",
    )
    is_available = models.BooleanField("В наличии (не в стоп-листе)", default=True)
    price_override = models.PositiveIntegerField("Особая цена на точке (₽)", blank=True, null=True)
    note = models.CharField("Примечание (например, завтраки до 12:00)", max_length=120, blank=True)

    class Meta:
        verbose_name = "Наличие на точке"
        verbose_name_plural = "Наличие на точках"
        unique_together = ("branch", "item")

    def __str__(self) -> str:
        status = "в наличии" if self.is_available else "стоп-лист"
        return f"{self.item.name} — {self.branch.short_label} ({status})"

    @property
    def effective_price(self) -> int:
        """Итоговая цена с учётом возможного переопределения для филиала."""
        return self.price_override if self.price_override is not None else self.item.price
