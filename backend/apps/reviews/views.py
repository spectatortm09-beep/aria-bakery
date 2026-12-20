"""DRF-контроллеры отзывов."""
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import ReviewSerializer
from .services import ReviewService


class ReviewListView(APIView):
    service_class = ReviewService

    def get(self, request):
        branch_slug = request.query_params.get("branch") or None
        reviews = self.service_class().get_reviews(branch_slug=branch_slug)
        return Response(ReviewSerializer(reviews, many=True).data)
