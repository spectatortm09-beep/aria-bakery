"""DRF-контроллеры конструктора тортов и галереи работ."""
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import (
    CakeDecorOptionSerializer,
    CakeEstimateRequestSerializer,
    CakeFillingSerializer,
    CakePortfolioItemSerializer,
    CakeShapeSerializer,
)
from .services import CakeCatalogService, CakePriceCalculatorService


class BuilderConfigView(APIView):
    """Отдаёт все справочники конструктора одним запросом."""

    service_class = CakeCatalogService

    def get(self, request):
        config = self.service_class().get_builder_config()
        ctx = {"request": request}
        return Response(
            {
                "shapes": CakeShapeSerializer(config["shapes"], many=True).data,
                "fillings": CakeFillingSerializer(config["fillings"], many=True, context=ctx).data,
                "decor_options": CakeDecorOptionSerializer(config["decor_options"], many=True).data,
                "delivery_fees": config["delivery_fees"],
            }
        )


class CakePortfolioListView(APIView):
    """Возвращает галерею тортов с фильтром по поводу."""

    service_class = CakeCatalogService

    def get(self, request):
        occasion = request.query_params.get("occasion") or None
        only_featured = request.query_params.get("featured") == "true"
        items = self.service_class().get_portfolio(
            occasion=occasion,
            only_featured=only_featured,
        )
        return Response(
            CakePortfolioItemSerializer(items, many=True, context={"request": request}).data
        )


class CakeEstimateView(APIView):
    """Выполняет серверный расчёт стоимости по параметрам конструктора."""

    service_class = CakePriceCalculatorService

    def post(self, request):
        serializer = CakeEstimateRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        estimate = self.service_class().calculate(
            shape_slug=data["shape_slug"],
            filling_slug=data["filling_slug"],
            weight_kg=data["weight_kg"],
            decor_slugs=data.get("decor_slugs", []),
            fulfillment_type=data["fulfillment_type"],
        )
        return Response(
            {
                "shape_name": estimate.shape_name,
                "filling_name": estimate.filling_name,
                "weight_kg": float(estimate.weight_kg),
                "servings_min": estimate.servings_min,
                "servings_max": estimate.servings_max,
                "base_price": estimate.base_price,
                "decor_price": estimate.decor_price,
                "delivery_fee": estimate.delivery_fee,
                "total_min": estimate.total_min,
                "total_max": estimate.total_max,
                "decor_names": estimate.decor_names,
            }
        )
