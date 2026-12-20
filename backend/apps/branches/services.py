"""Сервисный слой работы с филиалами."""
from core.exceptions import EntityNotFoundError
from .models import Branch
from .repositories import BranchRepository


class BranchService:
    """Бизнес-логика получения информации о точках сети."""

    def __init__(self, repository: BranchRepository | None = None) -> None:
        self._repository = repository or BranchRepository()

    def get_all_branches(self):
        """Возвращает все активные филиалы в заданном порядке."""
        return self._repository.get_active()

    def get_branch_or_raise(self, slug: str) -> Branch:
        """Возвращает филиал по slug либо выбрасывает EntityNotFoundError."""
        branch = self._repository.get_by_slug(slug)
        if branch is None:
            raise EntityNotFoundError(f"Точка «{slug}» не найдена.")
        return branch
