import { Formatters } from "../../../core/Formatters";
import { StorageAdapter } from "../../../core/StorageAdapter";
import type { BuilderConfig, CakeDraft, CakePortfolioItem } from "../types";

/**
 * Управляет состоянием и сохранением черновика конструктора торта.
 */
export class CakeDraftStore {
  private readonly storage = new StorageAdapter<Partial<CakeDraft>>("aria_cake_draft_v1");

  public createInitialDraft(config: BuilderConfig, activeBranchSlug: string): CakeDraft {
    const saved = this.storage.load();
    const defaultShape = config.shapes.find((s) => s.slug === "round") ?? config.shapes[0];
    const defaultFilling =
      config.fillings.find((f) => f.is_popular) ?? config.fillings[0];
    const defaultDecor = config.decor_options
      .filter((d) => d.is_default)
      .map((d) => d.slug);

    const base: CakeDraft = {
      shapeSlug: defaultShape?.slug ?? "round",
      fillingSlug: defaultFilling?.slug ?? "",
      weightKg: defaultShape?.default_weight_kg ?? 2.0,
      guestsCount: 10,
      creamColor: "#F5EFE6",
      dripStyle: "none",
      decorSlugs: defaultDecor,
      inscriptionText: "С праздником!",
      referenceCakeSlug: null,
      referenceCakeName: null,
      fulfillmentType: "pickup",
      pickupBranchSlug: activeBranchSlug || "pushkina",
      deliveryAddress: "",
      eventDate: Formatters.minEventDateIso(3),
      customerName: "",
      customerPhone: "",
      customerTelegram: "",
      comment: "",
    };

    if (!saved) return base;
    return {
      ...base,
      ...saved,
      eventDate:
        saved.eventDate && saved.eventDate >= Formatters.minEventDateIso(1)
          ? saved.eventDate
          : base.eventDate,
    };
  }

  public applyPortfolioReference(
    current: CakeDraft,
    item: CakePortfolioItem,
    config: BuilderConfig,
  ): CakeDraft {
    const targetShape = config.shapes.find((s) => s.slug === item.shape_slug);
    const clampedWeight = targetShape
      ? Math.min(
          targetShape.max_weight_kg,
          Math.max(targetShape.min_weight_kg, item.weight_kg),
        )
      : item.weight_kg;

    return {
      ...current,
      shapeSlug: item.shape_slug || current.shapeSlug,
      fillingSlug: item.filling_slug || current.fillingSlug,
      weightKg: clampedWeight,
      guestsCount: targetShape ? Math.round(clampedWeight * targetShape.servings_per_kg) : current.guestsCount,
      creamColor: item.default_cream_color || current.creamColor,
      dripStyle: item.default_drip_style || "none",
      decorSlugs:
        item.suggested_decor_slugs.length > 0
          ? [...item.suggested_decor_slugs]
          : current.decorSlugs,
      inscriptionText: item.default_inscription || current.inscriptionText,
      referenceCakeSlug: item.slug,
      referenceCakeName: item.name,
    };
  }

  public save(draft: CakeDraft): void {
    this.storage.save(draft);
  }

  public resetContactFields(draft: CakeDraft): CakeDraft {
    const cleaned = {
      ...draft,
      referenceCakeSlug: null,
      referenceCakeName: null,
      comment: "",
    };
    this.storage.clear();
    return cleaned;
  }
}

export const cakeDraftStore = new CakeDraftStore();
