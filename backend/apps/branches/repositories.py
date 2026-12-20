"""Репозиторий для выборки точек сети «АриЯ»."""
from core.repositories import BaseRepository
from .models import Branch


class BranchRepository(BaseRepository[Branch]):
    """Инкапсулирует запросы к таблице филиалов."""

    model = Branch

    def list_pickup_branches(self):
        """Возвращает активные точки, где можно забрать заказной торт."""
        return self.get_active().filter(is_cake_pickup_available=True)
