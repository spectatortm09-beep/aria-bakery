"""Базовый обобщённый репозиторий для инкапсуляции ORM-запросов."""
from typing import Generic, Optional, Type, TypeVar
from django.db import models

ModelT = TypeVar("ModelT", bound=models.Model)


class BaseRepository(Generic[ModelT]):
    """Единая база для классов доступа к данным.

    Выносит типовые ORM-операции из представлений и сервисов,
    чтобы бизнес-логика не зависела напрямую от QuerySet.
    """

    model: Type[ModelT]

    def get_queryset(self) -> models.QuerySet[ModelT]:
        """Возвращает базовый QuerySet для модели репозитория."""
        return self.model.objects.all()

    def get_active(self) -> models.QuerySet[ModelT]:
        """Возвращает только активные записи, если модель поддерживает is_active."""
        qs = self.get_queryset()
        if hasattr(self.model, "is_active"):
            return qs.filter(is_active=True)
        return qs

    def get_by_id(self, object_id: int) -> Optional[ModelT]:
        """Ищет запись по первичному ключу, возвращая None при отсутствии."""
        return self.get_queryset().filter(pk=object_id).first()

    def get_by_slug(self, slug: str) -> Optional[ModelT]:
        """Ищет активную запись по уникальному slug."""
        return self.get_active().filter(slug=slug).first()

    def create(self, **fields) -> ModelT:
        """Создаёт и сохраняет новую запись."""
        return self.model.objects.create(**fields)
