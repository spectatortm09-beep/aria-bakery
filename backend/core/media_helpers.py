"""Утилита авто-поиска загруженных пользователем изображений в папке media/seed."""
from pathlib import Path
from django.conf import settings


class SeedMediaResolver:
    """Находит локальный файл по базовому имени среди популярных расширений.

    Позволяет просто закинуть файл (например, menu_zavarnoe.jpg или .png)
    в backend/media/seed/ и сразу увидеть его на сайте без ручного запуска админки.
    """

    ALLOWED_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")

    @classmethod
    def expected_filename(cls, prefix: str, slug: str) -> str:
        """Возвращает каноничное ожидаемое имя файла с расширением .jpg."""
        return f"{prefix}_{slug}.jpg"

    @classmethod
    def resolve_seed_url(cls, prefix: str, slug: str, request=None) -> str | None:
        """Ищет файл `<prefix>_<slug>.<ext>` в media/seed и возвращает URL."""
        seed_dir = Path(settings.MEDIA_ROOT) / "seed"
        if not seed_dir.exists():
            return None

        stem = f"{prefix}_{slug}"
        for ext in cls.ALLOWED_EXTENSIONS:
            candidate = seed_dir / f"{stem}{ext}"
            if candidate.is_file():
                rel_url = f"{settings.MEDIA_URL}seed/{candidate.name}"
                return request.build_absolute_uri(rel_url) if request else rel_url
        return None
