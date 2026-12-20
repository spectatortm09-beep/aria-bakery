"""Модели конструктора тортов и галереи работ кондитерской «АриЯ»."""
from decimal import Decimal
from django.db import models
from core.models import SluggedNamedModel


class CakeShape(SluggedNamedModel):
    """Формат и геометрия торта для расчёта веса и 2.5D-визуализатора."""

    shape_key = models.CharField("Ключ визуализатора", max_length=32, default="round")
    subtitle = models.CharField("Короткая подпись", max_length=120, blank=True)
    min_weight_kg = models.DecimalField("Мин. вес (кг)", max_digits=4, decimal_places=1, default=Decimal("1.0"))
    max_weight_kg = models.DecimalField("Макс. вес (кг)", max_digits=4, decimal_places=1, default=Decimal("6.0"))
    default_weight_kg = models.DecimalField("Вес по умолчанию (кг)", max_digits=4, decimal_places=1, default=Decimal("2.0"))
    weight_step_kg = models.DecimalField("Шаг веса (кг)", max_digits=3, decimal_places=1, default=Decimal("0.5"))
    tiers = models.PositiveSmallIntegerField("Количество ярусов", default=1)
    servings_per_kg = models.PositiveSmallIntegerField("Порций на 1 кг", default=6)
    price_multiplier = models.DecimalField("Коэффициент сложности", max_digits=4, decimal_places=2, default=Decimal("1.00"))

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Формат торта"
        verbose_name_plural = "Форматы тортов"


class CakeFilling(SluggedNamedModel):
    """Начинка торта с цветовой палитрой для 2.5D-разреза."""

    flavor_profile = models.CharField("Вкусовой профиль", max_length=120)
    description = models.TextField("Состав и вкус")
    price_per_kg = models.PositiveIntegerField("Цена за 1 кг (₽)")
    sponge_color = models.CharField("Цвет бисквита (HEX)", max_length=7, default="#E6C99E")
    cream_color = models.CharField("Цвет крема (HEX)", max_length=7, default="#FBF5EA")
    accent_color = models.CharField("Цвет прослойки (HEX)", max_length=7, default="#B23A48")
    tags = models.JSONField("Метки (хит, с кислинкой и т.п.)", default=list, blank=True)
    is_popular = models.BooleanField("Хит заказов", default=False)
    image = models.ImageField("Фото разреза", upload_to="bakery/fillings/", blank=True, null=True)

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Начинка торта"
        verbose_name_plural = "Начинки тортов"


class CakeDecorOption(SluggedNamedModel):
    """Дополнительная опция оформления для конструктора торта."""

    decor_key = models.CharField("Ключ визуализатора", max_length=32)
    description = models.CharField("Описание", max_length=180, blank=True)
    price = models.PositiveIntegerField("Доплата (₽)", default=0)
    is_default = models.BooleanField("Включено по умолчанию", default=False)

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Опция декора"
        verbose_name_plural = "Опции декора"


class CakePortfolioItem(SluggedNamedModel):
    """Работа из галереи реальных/демо-тортов для кнопки «Хочу похожее»."""

    class Occasion(models.TextChoices):
        BIRTHDAY = "birthday", "День рождения"
        KIDS = "kids", "Детские"
        WEDDING = "wedding", "Свадьба и помолвка"
        JUBILEE = "jubilee", "Юбилей"
        FUN = "fun", "С юмором и по характеру"
        SEASONAL = "seasonal", "Сезонные наборы"

    occasion = models.CharField(
        "Повод",
        max_length=24,
        choices=Occasion.choices,
        default=Occasion.BIRTHDAY,
        db_index=True,
    )
    description = models.TextField("История и детали")
    weight_kg = models.DecimalField("Примерный вес (кг)", max_digits=4, decimal_places=1, default=Decimal("2.0"))
    approximate_price = models.PositiveIntegerField("Ориентир цены (₽)", default=4200)
    default_cream_color = models.CharField("Цвет крема (HEX)", max_length=7, default="#F4EFE6")
    default_drip_style = models.CharField("Подтёки", max_length=20, default="none")
    default_inscription = models.CharField("Пример надписи", max_length=60, blank=True)
    shape = models.ForeignKey(
        CakeShape,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="portfolio_items",
        verbose_name="Формат",
    )
    filling = models.ForeignKey(
        CakeFilling,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="portfolio_items",
        verbose_name="Рекомендуемая начинка",
    )
    suggested_decor = models.ManyToManyField(
        CakeDecorOption,
        blank=True,
        related_name="portfolio_items",
        verbose_name="Подходящий декор",
    )
    image = models.ImageField("Фото торта", upload_to="bakery/portfolio/", blank=True, null=True)
    cutaway_image = models.ImageField(
        "Фото разреза (соответствующее торту)",
        upload_to="bakery/portfolio/cutaways/",
        blank=True,
        null=True,
    )
    is_featured = models.BooleanField("Показывать в топе", default=False)

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Работа в галерее"
        verbose_name_plural = "Галерея тортов"
