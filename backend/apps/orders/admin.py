"""Админка заявок на торты с цветным статусом и предпросмотром референса."""
from django.contrib import admin
from django.utils.html import format_html
from .models import CakeOrder


@admin.register(CakeOrder)
class CakeOrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "reference_preview",
        "status_badge",
        "customer_name",
        "customer_phone",
        "event_date",
        "fulfillment_type",
        "shape",
        "filling",
        "weight_kg",
        "price_range",
        "notification_sent",
    )
    list_filter = ("status", "fulfillment_type", "pickup_branch", "event_date", "notification_sent")
    search_fields = ("order_number", "customer_name", "customer_phone", "inscription_text", "comment")
    readonly_fields = ("order_number", "reference_preview", "estimated_min", "estimated_max", "created_at", "updated_at")
    filter_horizontal = ("decor_options",)

    STATUS_COLORS = {
        CakeOrder.Status.NEW: ("#8C3B2B", "#FBEAE5"),
        CakeOrder.Status.CONFIRMED: ("#2D5A3D", "#E6F1E9"),
        CakeOrder.Status.IN_WORK: ("#7D5A1C", "#FBF2DC"),
        CakeOrder.Status.READY: ("#1E4D40", "#DFF1EC"),
        CakeOrder.Status.COMPLETED: ("#3D3A35", "#ECE8E1"),
        CakeOrder.Status.CANCELLED: ("#7A2424", "#F6E2E2"),
    }

    fieldsets = (
        ("Статус и номер", {"fields": ("order_number", "status", "notification_sent", "manager_note")}),
        ("Клиент и получение", {"fields": ("customer_name", "customer_phone", "customer_telegram", "event_date", "fulfillment_type", "pickup_branch", "delivery_address")}),
        ("Конфигурация торта", {"fields": ("shape", "filling", "weight_kg", "guests_count", "cream_color", "drip_style", "inscription_text", "decor_options", "comment")}),
        ("Референс и оценка", {"fields": ("reference_cake", "reference_image", "reference_preview", "estimated_min", "estimated_max")}),
        ("Служебное", {"fields": ("created_at", "updated_at")}),
    )

    def status_badge(self, obj: CakeOrder) -> str:
        fg, bg = self.STATUS_COLORS.get(obj.status, ("#333", "#eee"))
        return format_html(
            '<span style="display:inline-block;padding:3px 10px;border-radius:999px;'
            'font-weight:600;font-size:12px;color:{};background:{};">{}</span>',
            fg,
            bg,
            obj.get_status_display(),
        )

    status_badge.short_description = "Статус"

    def price_range(self, obj: CakeOrder) -> str:
        return f"{obj.estimated_min:,}–{obj.estimated_max:,} ₽".replace(",", " ")

    price_range.short_description = "Оценка"

    def reference_preview(self, obj: CakeOrder) -> str:
        img = obj.reference_image or (obj.reference_cake.image if obj.reference_cake else None)
        if img and getattr(img, "url", None):
            return format_html(
                '<img src="{}" style="width:64px;height:64px;object-fit:cover;'
                'border-radius:8px;border:1px solid #d7cfc2;" />',
                img.url,
            )
        return "—"

    reference_preview.short_description = "Референс"
