import type {
  BuilderConfig,
  CakeDraft,
  CakeEstimate,
  CakeShape,
} from "../types";

/**
 * Доменный калькулятор цены и рекомендованного веса торта.
 * Дублирует формулу backend CakePriceCalculatorService для мгновенного отклика в UI;
 * финальная стоимость при сохранении заявки всегда пересчитывается сервером.
 */
export class CakePriceCalculator {
  private static roundToFifty(value: number): number {
    return Math.round(value / 50) * 50;
  }

  public recommendWeightForGuests(shape: CakeShape, guests: number): number {
    // В среднем 160–170 г на гостя, подгоняем под шаг и границы формата
    const raw = guests / shape.servings_per_kg;
    const stepped = Math.round(raw / shape.weight_step_kg) * shape.weight_step_kg;
    return Math.min(shape.max_weight_kg, Math.max(shape.min_weight_kg, Number(stepped.toFixed(1))));
  }

  public calculate(config: BuilderConfig, draft: CakeDraft): CakeEstimate {
    const shape = config.shapes.find((s) => s.slug === draft.shapeSlug) ?? config.shapes[0];
    const filling =
      config.fillings.find((f) => f.slug === draft.fillingSlug) ?? config.fillings[0];

    if (!shape || !filling) {
      return {
        basePrice: 0,
        decorPrice: 0,
        deliveryFee: 0,
        totalMin: 0,
        totalMax: 0,
        servingsMin: 0,
        servingsMax: 0,
      };
    }

    const basePrice = CakePriceCalculator.roundToFifty(
      draft.weightKg * filling.price_per_kg * shape.price_multiplier,
    );
    const decorPrice = config.decor_options
      .filter((d) => draft.decorSlugs.includes(d.slug))
      .reduce((acc, item) => acc + item.price, 0);
    const deliveryFee = config.delivery_fees[draft.fulfillmentType] ?? 0;

    const subtotal = basePrice + decorPrice;
    const totalMin = CakePriceCalculator.roundToFifty(subtotal) + deliveryFee;
    const rawMax = CakePriceCalculator.roundToFifty(subtotal * 1.1) + deliveryFee;
    const totalMax = Math.max(rawMax, totalMin + 200);

    const servingsCenter = Math.round(draft.weightKg * shape.servings_per_kg);
    return {
      basePrice,
      decorPrice,
      deliveryFee,
      totalMin,
      totalMax,
      servingsMin: Math.max(1, servingsCenter - 1),
      servingsMax: servingsCenter + 2,
    };
  }
}

export const cakePriceCalculator = new CakePriceCalculator();
