"""DRF-контроллеры API меню и категорий."""
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import MenuCategorySerializer, MenuItemSerializer
from .services import MenuService


class MenuCatalogView(APIView):
    """Возвращает срез категорий и блюд для выбранной точки."""

    service_class = MenuService

    def get(self, request):
        branch_slug = request.query_params.get("branch") or None
        service = self.service_class()
        catalog = service.get_branch_catalog(branch_slug=branch_slug)
        return Response(
            {
                "branch": branch_slug,
                "categories": MenuCategorySerializer(catalog["categories"], many=True).data,
                "items": MenuItemSerializer(
                    catalog["items"],
                    many=True,
                    context={"request": request, "branch_slug": branch_slug},
                ).data,
            }
        )


class MenuItemListView(APIView):
    """Фильтруемый список позиций меню (по точке, категории, поиску и избранному)."""

    service_class = MenuService

    def get(self, request):
        branch_slug = request.query_params.get("branch") or None
        category_slug = request.query_params.get("category") or None
        search_query = request.query_params.get("q") or None
        only_featured = request.query_params.get("featured") == "true"

        service = self.service_class()
        items = service.get_menu_items(
            branch_slug=branch_slug,
            category_slug=category_slug,
            only_featured=only_featured,
            search_query=search_query,
        )
        serializer = MenuItemSerializer(
            items,
            many=True,
            context={"request": request, "branch_slug": branch_slug},
        )
        return Response(serializer.data)
