import { BaseService } from "../../core/BaseService";
import type { CakeDraft, OrderCreatedResponse } from "./types";

/**
 * Сервис отправки оформленной заявки на торт (с поддержкой загрузки фото-референса).
 */
export class OrderApiService extends BaseService {
  public async submitOrder(
    draft: CakeDraft,
    referenceFile: File | null,
  ): Promise<OrderCreatedResponse> {
    const formData = new FormData();
    formData.append("customer_name", draft.customerName);
    formData.append("customer_phone", draft.customerPhone);
    formData.append("customer_telegram", draft.customerTelegram);
    formData.append("event_date", draft.eventDate);
    formData.append("fulfillment_type", draft.fulfillmentType);
    if (draft.fulfillmentType === "pickup") {
      formData.append("pickup_branch_slug", draft.pickupBranchSlug);
    } else {
      formData.append("delivery_address", draft.deliveryAddress);
    }
    formData.append("shape_slug", draft.shapeSlug);
    formData.append("filling_slug", draft.fillingSlug);
    formData.append("decor_slugs", JSON.stringify(draft.decorSlugs));
    formData.append("weight_kg", draft.weightKg.toFixed(1));
    formData.append("guests_count", String(draft.guestsCount));
    formData.append("cream_color", draft.creamColor);
    formData.append("drip_style", draft.dripStyle);
    formData.append("inscription_text", draft.inscriptionText);
    if (draft.referenceCakeSlug) {
      formData.append("reference_cake_slug", draft.referenceCakeSlug);
    }
    formData.append("comment", draft.comment);
    if (referenceFile) {
      formData.append("reference_image", referenceFile);
    }

    return this.client.postForm<OrderCreatedResponse>("/orders/", formData);
  }
}

export const orderApiService = new OrderApiService();
