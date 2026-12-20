"""Репозиторий для выборки категорий и позиций меню с фильтрацией по филиалу."""
from django.db.models import Prefetch
from core.repositories import BaseRepository
from .models import BranchMenuAvailability, MenuCategory, MenuItem


class MenuCategoryRepository(BaseRepository[MenuCategory]):
    """Инкапсулирует запросы к категориям меню."""

    model = MenuCategory

    def list_active(self):
        return self.get_active()


class MenuItemRepository(BaseRepository[MenuItem]):
    """Инкапсулирует запросы к позициям меню с учётом филиалов и стоп-листа."""

    model = MenuItem

    def list_for_branch(
        self,
        branch_slug: str | None = None,
        category_slug: str | None = None,
        only_featured: bool = False,
        search_query: str | None = None,
    ):
        """Возвращает позиции меню с предзагруженными данными о наличии на точках."""
        avail_qs = BranchMenuAvailability.objects.select_related("branch")
        qs = (
            self.get_active()
            .select_related("category")
            .prefetch_related(Prefetch("branch_availabilities", queryset=avail_qs))
        )

        if branch_slug:
            qs = qs.filter(branch_availabilities__branch__slug=branch_slug)
        if category_slug:
            qs = qs.filter(category__slug=category_slug)
        if only_featured:
            qs = qs.filter(is_featured=True)
        if search_query:
            qs = qs.filter(name__icontains=search_query.strip()) | qs.filter(
                description__icontains=search_query.strip()
            )
        return qs.distinct().order_by("category__sort_order", "sort_order", "id")
