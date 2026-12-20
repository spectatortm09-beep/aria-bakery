"""Репозиторий заявок на торты."""
from core.repositories import BaseRepository
from .models import CakeOrder


class CakeOrderRepository(BaseRepository[CakeOrder]):
    model = CakeOrder

    def generate_next_number(self, year: int) -> str:
        """Генерирует читаемый номер заявки вида AR-2026-0001."""
        prefix = f"AR-{year}-"
        latest = (
            self.get_queryset()
            .filter(order_number__startswith=prefix)
            .order_by("-order_number")
            .values_list("order_number", flat=True)
            .first()
        )
        next_seq = 1
        if latest:
            try:
                next_seq = int(latest.split("-")[-1]) + 1
            except ValueError:
                next_seq = self.get_queryset().count() + 1
        return f"{prefix}{next_seq:04d}"
