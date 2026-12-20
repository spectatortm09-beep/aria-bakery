import { BaseService } from "../../core/BaseService";
import type { MenuCatalogResponse } from "./types";

/**
 * Сервис загрузки меню и витрины под выбранную точку.
 */
export class MenuApiService extends BaseService {
  public async getCatalog(branchSlug?: string): Promise<MenuCatalogResponse> {
    return this.client.get<MenuCatalogResponse>("/menu/catalog/", {
      branch: branchSlug,
    });
  }
}

export const menuApiService = new MenuApiService();
