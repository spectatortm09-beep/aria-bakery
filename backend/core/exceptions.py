"""Доменные исключения и единый обработчик ошибок DRF."""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


class DomainError(Exception):
    """Базовое исключение бизнес-логики приложения."""

    default_code = "domain_error"
    http_status = status.HTTP_400_BAD_REQUEST

    def __init__(self, message: str, code: str | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.code = code or self.default_code


class EntityNotFoundError(DomainError):
    """Сущность не найдена или отключена."""

    default_code = "not_found"
    http_status = status.HTTP_404_NOT_FOUND


class InvalidCakeConfigurationError(DomainError):
    """Некорректные параметры конфигурации или расчёта торта."""

    default_code = "invalid_cake_config"
    http_status = status.HTTP_400_BAD_REQUEST


def aria_exception_handler(exc, context):
    """Приводит доменные ошибки и ошибки DRF к единому JSON-формату."""
    if isinstance(exc, DomainError):
        return Response(
            {"error": {"code": exc.code, "message": exc.message}},
            status=exc.http_status,
        )

    response = exception_handler(exc, context)
    if response is not None and isinstance(response.data, dict):
        return Response(
            {
                "error": {
                    "code": "validation_error" if response.status_code == 400 else "api_error",
                    "message": "Проверьте корректность переданных данных.",
                    "details": response.data,
                }
            },
            status=response.status_code,
        )
    return response
