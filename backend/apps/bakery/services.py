"""Сервисы каталога мастерской и авторитетного серверного расчёта цены торта."""
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from core.exceptions import InvalidCakeConfigurationError
from .models import CakeDecorOption, CakeFilling, CakeShape
from .repositories import (
    CakeDecorRepository,
    CakeFillingRepository,
    CakePortfolioRepository,
    CakeShapeRepository,
)

# Базовые тарифы получения заказа (самовывоз бесплатный)
DELIVERY_FEES = {
    "pickup": 0,
    "delivery_georgievsk": 450,
    "delivery_kmv": 950,
}

# Диапазон ручной сложности декора (+/- от базового расчёта)
PRICE_SPREAD_RATIO = Decimal("0.10")


@dataclass(frozen=True)
class CakePriceEstimate:
    """Структурированный результат расчёта стоимости и порций торта."""

    shape_name: str
    filling_name: str
    weight_kg: Decimal
    servings_min: int
    servings_max: int
    base_price: int
    decor_price: int
    delivery_fee: int
    total_min: int
    total_max: int
    decor_names: list[str]


class CakeCatalogService:
    """Формирует справочные данные для конструктора и галереи."""

    def __init__(
        self,
        shape_repo: CakeShapeRepository | None = None,
        filling_repo: CakeFillingRepository | None = None,
        decor_repo: CakeDecorRepository | None = None,
        portfolio_repo: CakePortfolioRepository | None = None,
    ) -> None:
        self._shape_repo = shape_repo or CakeShapeRepository()
        self._filling_repo = filling_repo or CakeFillingRepository()
        self._decor_repo = decor_repo or CakeDecorRepository()
        self._portfolio_repo = portfolio_repo or CakePortfolioRepository()

    def get_builder_config(self) -> dict:
        return {
            "shapes": list(self._shape_repo.get_active()),
            "fillings": list(self._filling_repo.get_active()),
            "decor_options": list(self._decor_repo.get_active()),
            "delivery_fees": DELIVERY_FEES,
        }

    def get_portfolio(self, occasion: str | None = None, only_featured: bool = False):
        return self._portfolio_repo.list_filtered(
            occasion=occasion,
            only_featured=only_featured,
        )


class CakePriceCalculatorService:
    """Рассчитывает ориентировочную стоимость торта на стороне сервера."""

    def __init__(
        self,
        shape_repo: CakeShapeRepository | None = None,
        filling_repo: CakeFillingRepository | None = None,
        decor_repo: CakeDecorRepository | None = None,
    ) -> None:
        self._shape_repo = shape_repo or CakeShapeRepository()
        self._filling_repo = filling_repo or CakeFillingRepository()
        self._decor_repo = decor_repo or CakeDecorRepository()

    @staticmethod
    def _round_to_fifty(value: Decimal) -> int:
        """Округляет сумму до ближайших 50 ₽ для аккуратной вилки цены."""
        rounded = (value / Decimal("50")).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
        return int(rounded * 50)

    def resolve_entities(
        self,
        shape_slug: str,
        filling_slug: str,
        decor_slugs: list[str],
    ) -> tuple[CakeShape, CakeFilling, list[CakeDecorOption]]:
        """Проверяет и загружает выбранные параметры конфигурации из БД."""
        shape = self._shape_repo.get_by_slug(shape_slug)
        if shape is None:
            raise InvalidCakeConfigurationError(f"Неизвестный формат торта: {shape_slug}.")

        filling = self._filling_repo.get_by_slug(filling_slug)
        if filling is None:
            raise InvalidCakeConfigurationError(f"Неизвестная начинка: {filling_slug}.")

        decor_items = self._decor_repo.get_by_slugs(decor_slugs)
        return shape, filling, decor_items

    def calculate(
        self,
        shape_slug: str,
        filling_slug: str,
        weight_kg: Decimal,
        decor_slugs: list[str] | None = None,
        fulfillment_type: str = "pickup",
    ) -> CakePriceEstimate:
        """Вычисляет вилку стоимости торта, проверяя границы допустимого веса."""
        shape, filling, decor_items = self.resolve_entities(
            shape_slug=shape_slug,
            filling_slug=filling_slug,
            decor_slugs=decor_slugs or [],
        )

        if weight_kg < shape.min_weight_kg or weight_kg > shape.max_weight_kg:
            raise InvalidCakeConfigurationError(
                f"Для формата «{shape.name}» вес должен быть от {shape.min_weight_kg} до {shape.max_weight_kg} кг."
            )

        if fulfillment_type not in DELIVERY_FEES:
            raise InvalidCakeConfigurationError("Неизвестный способ получения заказа.")

        raw_base = weight_kg * Decimal(filling.price_per_kg) * shape.price_multiplier
        base_price = self._round_to_fifty(raw_base)
        decor_price = sum(item.price for item in decor_items)
        delivery_fee = DELIVERY_FEES[fulfillment_type]

        subtotal = Decimal(base_price + decor_price)
        low_estimate = self._round_to_fifty(subtotal) + delivery_fee
        high_estimate = self._round_to_fifty(subtotal * (Decimal("1.00") + PRICE_SPREAD_RATIO)) + delivery_fee

        servings_center = int((weight_kg * Decimal(shape.servings_per_kg)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        servings_min = max(1, servings_center - 1)
        servings_max = servings_center + 2

        return CakePriceEstimate(
            shape_name=shape.name,
            filling_name=filling.name,
            weight_kg=weight_kg,
            servings_min=servings_min,
            servings_max=servings_max,
            base_price=base_price,
            decor_price=decor_price,
            delivery_fee=delivery_fee,
            total_min=low_estimate,
            total_max=max(high_estimate, low_estimate + 200),
            decor_names=[item.name for item in decor_items],
        )
