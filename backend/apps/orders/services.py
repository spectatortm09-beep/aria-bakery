"""Сервис оформления заявок на торты с авторасчётом и уведомлением."""
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from apps.bakery.repositories import CakePortfolioRepository
from apps.bakery.services import CakePriceCalculatorService
from apps.branches.services import BranchService
from core.exceptions import InvalidCakeConfigurationError
from core.notifications import (
    NotificationService,
    NotificationServiceFactory,
    OrderNotificationPayload,
)
from .models import CakeOrder
from .repositories import CakeOrderRepository


@dataclass(frozen=True)
class CreateOrderCommand:
    """Входные данные для создания заявки на торт."""

    customer_name: str
    customer_phone: str
    customer_telegram: str
    event_date: date
    fulfillment_type: str
    pickup_branch_slug: str | None
    delivery_address: str
    shape_slug: str
    filling_slug: str
    decor_slugs: list[str]
    weight_kg: Decimal
    guests_count: int
    cream_color: str
    drip_style: str
    inscription_text: str
    reference_cake_slug: str | None
    reference_image: object | None
    comment: str


class OrderService:
    """Оркестрирует валидацию, расчёт цены, сохранение и уведомление о заявке."""

    def __init__(
        self,
        order_repo: CakeOrderRepository | None = None,
        calculator: CakePriceCalculatorService | None = None,
        branch_service: BranchService | None = None,
        portfolio_repo: CakePortfolioRepository | None = None,
        notifier: NotificationService | None = None,
    ) -> None:
        self._order_repo = order_repo or CakeOrderRepository()
        self._calculator = calculator or CakePriceCalculatorService()
        self._branch_service = branch_service or BranchService()
        self._portfolio_repo = portfolio_repo or CakePortfolioRepository()
        self._notifier = notifier or NotificationServiceFactory.create()

    def create_order(self, cmd: CreateOrderCommand) -> CakeOrder:
        """Создаёт заявку на основе проверенного расчёта и уведомляет выбранный канал."""
        if cmd.event_date < timezone.localdate():
            raise InvalidCakeConfigurationError("Дата праздника не может быть в прошлом.")

        pickup_branch = None
        if cmd.fulfillment_type == CakeOrder.FulfillmentType.PICKUP:
            if not cmd.pickup_branch_slug:
                raise InvalidCakeConfigurationError("Выберите точку для самовывоза.")
            pickup_branch = self._branch_service.get_branch_or_raise(cmd.pickup_branch_slug)
        elif not cmd.delivery_address.strip():
            raise InvalidCakeConfigurationError("Укажите адрес или город доставки по КМВ.")

        shape, filling, decor_items = self._calculator.resolve_entities(
            shape_slug=cmd.shape_slug,
            filling_slug=cmd.filling_slug,
            decor_slugs=cmd.decor_slugs,
        )
        estimate = self._calculator.calculate(
            shape_slug=cmd.shape_slug,
            filling_slug=cmd.filling_slug,
            weight_kg=cmd.weight_kg,
            decor_slugs=cmd.decor_slugs,
            fulfillment_type=cmd.fulfillment_type,
        )

        reference_cake = (
            self._portfolio_repo.get_by_slug(cmd.reference_cake_slug)
            if cmd.reference_cake_slug
            else None
        )

        with transaction.atomic():
            order_number = self._order_repo.generate_next_number(timezone.localdate().year)
            order = self._order_repo.create(
                order_number=order_number,
                customer_name=cmd.customer_name.strip(),
                customer_phone=cmd.customer_phone.strip(),
                customer_telegram=cmd.customer_telegram.strip(),
                event_date=cmd.event_date,
                fulfillment_type=cmd.fulfillment_type,
                pickup_branch=pickup_branch,
                delivery_address=cmd.delivery_address.strip(),
                shape=shape,
                filling=filling,
                weight_kg=cmd.weight_kg,
                guests_count=cmd.guests_count,
                cream_color=cmd.cream_color,
                drip_style=cmd.drip_style,
                inscription_text=cmd.inscription_text.strip(),
                reference_cake=reference_cake,
                reference_image=cmd.reference_image,
                comment=cmd.comment.strip(),
                estimated_min=estimate.total_min,
                estimated_max=estimate.total_max,
            )
            if decor_items:
                order.decor_options.set(decor_items)

        fulfillment_label = (
            f"Самовывоз ({pickup_branch.short_label})"
            if pickup_branch
            else f"{order.get_fulfillment_type_display()}: {order.delivery_address}"
        )
        cake_summary = (
            f"{shape.name}, {filling.name}, {cmd.weight_kg} кг"
            + (f", декор: {', '.join(estimate.decor_names)}" if estimate.decor_names else "")
            + (f", надпись: «{order.inscription_text}»" if order.inscription_text else "")
        )
        payload = OrderNotificationPayload(
            order_number=order.order_number,
            customer_name=order.customer_name,
            customer_phone=order.customer_phone,
            event_date=order.event_date.strftime("%d.%m.%Y"),
            fulfillment_label=fulfillment_label,
            cake_summary=cake_summary,
            estimated_price_range=f"{order.estimated_min:,}–{order.estimated_max:,} ₽".replace(",", " "),
            comment=order.comment,
        )

        sent = self._notifier.send_order_created(payload)
        order.notification_sent = sent
        order.save(update_fields=("notification_sent",))
        return order
