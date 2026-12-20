"""Модель точки (филиала) кондитерской-кафе «АриЯ»."""
from django.db import models
from core.models import SluggedNamedModel


class Branch(SluggedNamedModel):
    """Филиал сети с собственным форматом, контактами и особенностями кухни."""

    class FormatType(models.TextChoices):
        PASTRY_SHOP = "pastry_shop", "Кондитерская и кофейня"
        FULL_CAFE = "full_cafe", "Кафе-кофейня с кухней"

    short_label = models.CharField("Короткая подпись", max_length=60)
    format_type = models.CharField(
        "Формат",
        max_length=24,
        choices=FormatType.choices,
        default=FormatType.PASTRY_SHOP,
    )
    address = models.CharField("Адрес", max_length=200)
    landmark = models.CharField("Ориентир", max_length=120, blank=True)
    phone = models.CharField("Телефон", max_length=32)
    working_hours = models.CharField("График работы", max_length=120)
    tagline = models.CharField("Короткое описание формата", max_length=240)
    description = models.TextField("Подробно о точке", blank=True)
    features = models.JSONField("Особенности (список)", default=list, blank=True)
    seats_count = models.PositiveIntegerField("Посадочных мест", default=0)
    average_check = models.PositiveIntegerField("Средний чек (₽)", default=450)
    rating = models.DecimalField("Рейтинг на картах", max_digits=2, decimal_places=1, default=4.9)
    yandex_maps_url = models.URLField("Ссылка на Яндекс.Карты", blank=True)
    twogis_url = models.URLField("Ссылка на 2ГИС", blank=True)
    telegram_url = models.URLField("Telegram", blank=True)
    instagram_handle = models.CharField("Instagram", max_length=64, blank=True)
    latitude = models.FloatField("Широта", default=44.1512)
    longitude = models.FloatField("Долгота", default=43.4715)
    image = models.ImageField("Фото точки (интерьер 1)", upload_to="branches/", blank=True, null=True)
    secondary_image = models.ImageField("Фото точки (интерьер 2)", upload_to="branches/", blank=True, null=True)
    is_cake_pickup_available = models.BooleanField("Выдача заказных тортов", default=True)

    class Meta(SluggedNamedModel.Meta):
        verbose_name = "Точка"
        verbose_name_plural = "Точки"
