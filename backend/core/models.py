"""Абстрактные базовые модели для всех доменных сущностей проекта."""
from django.db import models


class TimeStampedModel(models.Model):
    """Хранит дату создания и последнего обновления записи."""

    created_at = models.DateTimeField("Создано", auto_now_add=True)
    updated_at = models.DateTimeField("Обновлено", auto_now=True)

    class Meta:
        abstract = True


class OrderedModel(models.Model):
    """Позволяет вручную управлять порядком вывода элементов в админке."""

    sort_order = models.PositiveIntegerField("Порядок", default=0, db_index=True)
    is_active = models.BooleanField("Активно", default=True, db_index=True)

    class Meta:
        abstract = True
        ordering = ("sort_order", "id")


class SluggedNamedModel(TimeStampedModel, OrderedModel):
    """Общая основа для справочников с человекочитаемым именем и slug."""

    name = models.CharField("Название", max_length=140)
    slug = models.SlugField("Идентификатор (slug)", max_length=160, unique=True)

    class Meta(OrderedModel.Meta):
        abstract = True

    def __str__(self) -> str:
        return self.name
