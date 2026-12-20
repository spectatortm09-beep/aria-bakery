"""Репозиторий и сервис отзывов."""
from core.repositories import BaseRepository
from .models import Review


class ReviewRepository(BaseRepository[Review]):
    model = Review

    def list_published(self, branch_slug: str | None = None):
        qs = self.get_active().select_related("branch")
        if branch_slug:
            qs = qs.filter(branch__slug=branch_slug)
        return qs
