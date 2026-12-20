"""Подсистема уведомлений о новых заявках на торты.

В локальной разработке используется LoggingNotificationService,
а при появлении токена бота достаточно переключить NOTIFICATION_BACKEND=telegram.
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass
import json
import logging
from urllib import request as urllib_request
from urllib.error import URLError
from django.conf import settings

logger = logging.getLogger("aria.notifications")


@dataclass(frozen=True)
class OrderNotificationPayload:
    """Компактная карточка заказа для передачи в любой канал уведомлений."""

    order_number: str
    customer_name: str
    customer_phone: str
    event_date: str
    fulfillment_label: str
    cake_summary: str
    estimated_price_range: str
    comment: str = ""


class NotificationService(ABC):
    """Абстрактный контракт канала уведомлений о заявке."""

    @abstractmethod
    def send_order_created(self, payload: OrderNotificationPayload) -> bool:
        """Отправляет уведомление о новой заявке и возвращает статус успеха."""


class LoggingNotificationService(NotificationService):
    """Локальный канал: красиво пишет карточку заявки в консоль Django."""

    def send_order_created(self, payload: OrderNotificationPayload) -> bool:
        logger.info(
            "НОВАЯ ЗАЯВКА %s | Клиент: %s (%s) | Дата: %s | %s | %s | Оценка: %s | Комментарий: %s",
            payload.order_number,
            payload.customer_name,
            payload.customer_phone,
            payload.event_date,
            payload.fulfillment_label,
            payload.cake_summary,
            payload.estimated_price_range,
            payload.comment or "—",
        )
        return True


class TelegramNotificationService(NotificationService):
    """Канал отправки заявок в рабочий чат кондитера в Telegram."""

    API_TEMPLATE = "https://api.telegram.org/bot{token}/sendMessage"

    def __init__(self, bot_token: str, chat_id: str) -> None:
        self._bot_token = bot_token
        self._chat_id = chat_id

    def _format_message(self, payload: OrderNotificationPayload) -> str:
        """Формирует читаемый текст карточки для Telegram."""
        return (
            f"🎂 Новая заявка {payload.order_number}\n"
            f"Клиент: {payload.customer_name}\n"
            f"Телефон: {payload.customer_phone}\n"
            f"Дата: {payload.event_date}\n"
            f"Получение: {payload.fulfillment_label}\n"
            f"Торт: {payload.cake_summary}\n"
            f"Ориентир по цене: {payload.estimated_price_range}\n"
            f"Комментарий: {payload.comment or '—'}"
        )

    def send_order_created(self, payload: OrderNotificationPayload) -> bool:
        if not self._bot_token or not self._chat_id:
            logger.warning(
                "TelegramNotificationService не настроен (пустой токен/chat_id) — заявка %s сохранена только в БД.",
                payload.order_number,
            )
            return False

        body = json.dumps(
            {"chat_id": self._chat_id, "text": self._format_message(payload)}
        ).encode("utf-8")
        req = urllib_request.Request(
            self.API_TEMPLATE.format(token=self._bot_token),
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib_request.urlopen(req, timeout=8) as resp:
                return 200 <= resp.status < 300
        except URLError as exc:
            logger.error("Ошибка отправки заявки %s в Telegram: %s", payload.order_number, exc)
            return False


class NotificationServiceFactory:
    """Фабрика выбора активного канала уведомлений по настройкам проекта."""

    @staticmethod
    def create() -> NotificationService:
        """Возвращает настроенную реализацию NotificationService."""
        backend = getattr(settings, "NOTIFICATION_BACKEND", "log")
        if backend == "telegram":
            return TelegramNotificationService(
                bot_token=getattr(settings, "TELEGRAM_BOT_TOKEN", ""),
                chat_id=getattr(settings, "TELEGRAM_CHAT_ID", ""),
            )
        return LoggingNotificationService()
