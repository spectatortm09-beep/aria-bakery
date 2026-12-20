#!/usr/bin/env python
"""Точка входа для команд управления Django-проектом «АриЯ»."""
import os
import sys


def main() -> None:
    """Запускает административные утилиты Django с локальными настройками по умолчанию."""
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.dev")
    from django.core.management import execute_from_command_line

    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
