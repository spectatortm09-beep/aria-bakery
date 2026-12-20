"""Корневой маршрутизатор API, админки и локальных медиа-файлов."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "АриЯ — управление кондитерской и кафе"
admin.site.site_title = "АриЯ Админка"
admin.site.index_title = "Точки, меню, витрина, торты и заявки"

api_v1_patterns = [
    path("branches/", include("apps.branches.urls")),
    path("menu/", include("apps.menu.urls")),
    path("bakery/", include("apps.bakery.urls")),
    path("reviews/", include("apps.reviews.urls")),
    path("orders/", include("apps.orders.urls")),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include((api_v1_patterns, "api_v1"))),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
