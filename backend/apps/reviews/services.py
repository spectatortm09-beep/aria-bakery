"""Сервис получения опубликованных отзывов."""
from .repositories import ReviewRepository


class ReviewService:
    def __init__(self, repository: ReviewRepository | None = None) -> None:
        self._repository = repository or ReviewRepository()

    def get_reviews(self, branch_slug: str | None = None):
        return self._repository.list_published(branch_slug=branch_slug)
