"""DRF-контроллер приёма заявок из конструктора тортов."""
import json
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import CakeOrderCreateSerializer, CakeOrderResponseSerializer
from .services import CreateOrderCommand, OrderService


class CakeOrderCreateView(APIView):
    """Принимает заявку (JSON или FormData с референсом) и создаёт заказ."""

    service_class = OrderService

    @staticmethod
    def _normalize_multipart_payload(raw_data) -> dict:
        """Разворачивает JSON-список decor_slugs при отправке через FormData."""
        data = raw_data.copy()
        if "decor_slugs" in data and hasattr(data, "getlist"):
            raw_list = data.getlist("decor_slugs")
            if len(raw_list) == 1 and isinstance(raw_list[0], str) and raw_list[0].startswith("["):
                try:
                    parsed = json.loads(raw_list[0])
                    data.setlist("decor_slugs", parsed)
                except json.JSONDecodeError:
                    pass
        return data

    def post(self, request):
        normalized = self._normalize_multipart_payload(request.data)
        serializer = CakeOrderCreateSerializer(data=normalized)
        serializer.is_valid(raise_exception=True)
        d = serializer.validated_data

        cmd = CreateOrderCommand(
            customer_name=d["customer_name"],
            customer_phone=d["customer_phone"],
            customer_telegram=d.get("customer_telegram", ""),
            event_date=d["event_date"],
            fulfillment_type=d["fulfillment_type"],
            pickup_branch_slug=d.get("pickup_branch_slug") or None,
            delivery_address=d.get("delivery_address", ""),
            shape_slug=d["shape_slug"],
            filling_slug=d["filling_slug"],
            decor_slugs=d.get("decor_slugs", []),
            weight_kg=d["weight_kg"],
            guests_count=d.get("guests_count", 10),
            cream_color=d.get("cream_color", "#F4EFE6"),
            drip_style=d.get("drip_style", "none"),
            inscription_text=d.get("inscription_text", ""),
            reference_cake_slug=d.get("reference_cake_slug") or None,
            reference_image=d.get("reference_image"),
            comment=d.get("comment", ""),
        )
        order = self.service_class().create_order(cmd)
        return Response(
            CakeOrderResponseSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )
