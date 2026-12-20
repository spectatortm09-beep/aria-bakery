"""Модель заявки на изготовление торта со снимком расчёта и референсом."""
from decimal import Decimal
from django.db import models
from core.models import TimeStampedModel
from apps.bakery.models import CakeDecorOption, CakeFilling, CakePortfolioItem, CakeShape
from apps.branches.models import Branch


class CakeOrder(TimeStampedModel):
    """Заявка клиента из 2.5D-конструктора с карточкой для кондитера."""

    class Status(models.TextChoices):
        NEW = "new", "Новая"
        CONFIRMED = "confirmed", "Подтверждена"
        IN_WORK = "in_work", "В работе"
        READY = "ready", "Готова к выдаче"
        COMPLETED = "completed", "Выдана"
        CANCELLED = "cancelled", "Отменена"

    class FulfillmentType(models.TextChoices):
        PICKUP = "pickup", "Самовывоз из точки"
        DELIVERY_GEORGIEVSK = "delivery_georgievsk", "Доставка по Георгиевску"
        DELIVERY_KMV = "delivery_kmv", "Доставка по КМВ"

    order_number = models.CharField("Номер заявки", max_length=24, unique=True, db_index=True)
    status = models.CharField("Статус", max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)

    # Контакты заказчика
    customer_name = models.CharField("Имя", max_length=120)
    customer_phone = models.CharField("Телефон", max_length=32)
    customer_telegram = models.CharField("Telegram / контакт", max_length=80, blank=True)

    # Логистика
    event_date = models.DateField("Дата праздника / выдачи")
    fulfillment_type = models.CharField(
        "Способ получения",
        max_length=24,
        choices=FulfillmentType.choices,
        default=FulfillmentType.PICKUP,
    )
    pickup_branch = models.ForeignKey(
        Branch,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="cake_orders",
        verbose_name="Точка самовывоза",
    )
    delivery_address = models.CharField("Адрес / город КМВ", max_length=240, blank=True)

    # Параметры торта
    shape = models.ForeignKey(CakeShape, on_delete=models.PROTECT, related_name="orders", verbose_name="Формат")
    filling = models.ForeignKey(CakeFilling, on_delete=models.PROTECT, related_name="orders", verbose_name="Начинка")
    decor_options = models.ManyToManyField(
        CakeDecorOption,
        blank=True,
        related_name="orders",
        verbose_name="Опции декора",
    )
    weight_kg = models.DecimalField("Вес (кг)", max_digits=4, decimal_places=1, default=Decimal("2.0"))
    guests_count = models.PositiveSmallIntegerField("Количество гостей", default=10)
    cream_color = models.CharField("Цвет крема (HEX)", max_length=7, default="#F4EFE6")
    drip_style = models.CharField("Подтёки", max_length=24, default="none")
    inscription_text = models.CharField("Надпись на торте", max_length=80, blank=True)
    reference_cake = models.ForeignKey(
        CakePortfolioItem,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="referenced_orders",
        verbose_name="Референс из галереи",
    )
    reference_image = models.ImageField("Загруженный референс", upload_to="orders/references/", blank=True, null=True)
    comment = models.TextField("Пожелания к торту", blank=True)

    # Снимок расчёта стоимости на момент оформления
    estimated_min = models.PositiveIntegerField("Оценка от (₽)", default=0)
    estimated_max = models.PositiveIntegerField("Оценка до (₽)", default=0)
    notification_sent = models.BooleanField("Уведомление отправлено", default=False)
    manager_note = models.TextField("Заметка кондитера", blank=True)

    class Meta:
        verbose_name = "Заявка на торт"
        verbose_name_plural = "Заявки на торты"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"{self.order_number} — {self.customer_name} ({self.get_status_display()})"
