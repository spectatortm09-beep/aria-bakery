"""Репозитории для справочников конструктора тортов и галереи."""
from core.repositories import BaseRepository
from .models import CakeDecorOption, CakeFilling, CakePortfolioItem, CakeShape


class CakeShapeRepository(BaseRepository[CakeShape]):
    model = CakeShape


class CakeFillingRepository(BaseRepository[CakeFilling]):
    model = CakeFilling


class CakeDecorRepository(BaseRepository[CakeDecorOption]):
    model = CakeDecorOption

    def get_by_slugs(self, slugs: list[str]):
        if not slugs:
            return []
        return list(self.get_active().filter(slug__in=slugs))


class CakePortfolioRepository(BaseRepository[CakePortfolioItem]):
    model = CakePortfolioItem

    def list_filtered(self, occasion: str | None = None, only_featured: bool = False):
        qs = (
            self.get_active()
            .select_related("shape", "filling")
            .prefetch_related("suggested_decor")
        )
        if occasion:
            qs = qs.filter(occasion=occasion)
        if only_featured:
            qs = qs.filter(is_featured=True)
        return qs
