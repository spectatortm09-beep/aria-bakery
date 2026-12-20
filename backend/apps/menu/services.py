"""Сервисный слой формирования меню для конкретной точки."""
from apps.branches.services import BranchService
from .repositories import MenuCategoryRepository, MenuItemRepository


class MenuService:
    """Объединяет категории и отфильтрованные позиции меню под выбранный филиал."""

    def __init__(
        self,
        category_repo: MenuCategoryRepository | None = None,
        item_repo: MenuItemRepository | None = None,
        branch_service: BranchService | None = None,
    ) -> None:
        self._category_repo = category_repo or MenuCategoryRepository()
        self._item_repo = item_repo or MenuItemRepository()
        self._branch_service = branch_service or BranchService()

    def get_categories(self):
        return self._category_repo.list_active()

    def get_menu_items(
        self,
        branch_slug: str | None = None,
        category_slug: str | None = None,
        only_featured: bool = False,
        search_query: str | None = None,
    ):
        """Проверяет существование филиала (если передан) и возвращает позиции."""
        if branch_slug:
            self._branch_service.get_branch_or_raise(branch_slug)
        return self._item_repo.list_for_branch(
            branch_slug=branch_slug,
            category_slug=category_slug,
            only_featured=only_featured,
            search_query=search_query,
        )

    def get_branch_catalog(self, branch_slug: str | None = None):
        """Возвращает полный срез категорий и позиций для переключателя на фронте."""
        items = list(self.get_menu_items(branch_slug=branch_slug))
        used_category_ids = {item.category_id for item in items}
        categories = [
            category
            for category in self._category_repo.list_active()
            if not branch_slug or category.id in used_category_ids
        ]
        return {"categories": categories, "items": items}
