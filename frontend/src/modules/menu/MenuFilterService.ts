import type { MenuItem } from "./types";

/**
 * Доменный сервис клиентской фильтрации позиций меню без лишних запросов к серверу.
 */
export class MenuFilterService {
  public filter(
    items: MenuItem[],
    activeCategorySlug: string,
    searchQuery: string,
    onlyHits: boolean,
  ): MenuItem[] {
    const normalized = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (activeCategorySlug !== "all" && item.category_slug !== activeCategorySlug) {
        return false;
      }
      if (onlyHits && !item.is_featured) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = `${item.name} ${item.description} ${item.tags.join(" ")}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }
}

export const menuFilterService = new MenuFilterService();
