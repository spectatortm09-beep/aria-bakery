/**
 * Утилитарный класс форматирования цен, веса, телефонов и дат под русскую локаль.
 */
export class Formatters {
  private static readonly rubleFormat = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  });

  public static price(value: number): string {
    return `${this.rubleFormat.format(Math.round(value))} ₽`;
  }

  public static priceRange(min: number, max: number): string {
    if (min === max) return this.price(min);
    return `${this.rubleFormat.format(Math.round(min))}–${this.rubleFormat.format(Math.round(max))} ₽`;
  }

  public static weight(kg: number): string {
    return `${kg.toFixed(1).replace(".", ",")} кг`;
  }

  public static phoneHref(phone: string): string {
    const digits = phone.replace(/[^\d+]/g, "");
    return `tel:${digits}`;
  }

  public static minEventDateIso(daysAhead = 2): string {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    return date.toISOString().split("T")[0];
  }

  public static humanDate(isoDate: string): string {
    if (!isoDate) return "";
    const parsed = new Date(`${isoDate}T12:00:00`);
    return parsed.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
}
