"""DRF-контроллеры для эндпоинтов филиалов."""
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import BranchSerializer
from .services import BranchService


class BranchListView(APIView):
    """Отдаёт список активных точек сети «АриЯ»."""

    service_class = BranchService

    def get(self, request):
        service = self.service_class()
        branches = service.get_all_branches()
        serializer = BranchSerializer(branches, many=True, context={"request": request})
        return Response(serializer.data)


class BranchDetailView(APIView):
    """Отдаёт детальную карточку конкретной точки по её slug."""

    service_class = BranchService

    def get(self, request, slug: str):
        service = self.service_class()
        branch = service.get_branch_or_raise(slug)
        serializer = BranchSerializer(branch, context={"request": request})
        return Response(serializer.data)
