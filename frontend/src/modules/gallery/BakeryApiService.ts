import { BaseService } from "../../core/BaseService";
import type { BuilderConfig, CakePortfolioItem, FulfillmentType } from "../cake-builder/types";

export interface ServerEstimateResponse {
  base_price: number;
  decor_price: number;
  delivery_fee: number;
  total_min: number;
  total_max: number;
  servings_min: number;
  servings_max: number;
}

/**
 * Сервис получения справочников конструктора, галереи работ и серверной проверки цены.
 */
export class BakeryApiService extends BaseService {
  public async getBuilderConfig(): Promise<BuilderConfig> {
    return this.client.get<BuilderConfig>("/bakery/config/");
  }

  public async getPortfolio(occasion?: string): Promise<CakePortfolioItem[]> {
    return this.client.get<CakePortfolioItem[]>("/bakery/portfolio/", {
      occasion: occasion && occasion !== "all" ? occasion : undefined,
    });
  }

  public async estimateCake(payload: {
    shape_slug: string;
    filling_slug: string;
    weight_kg: number;
    decor_slugs: string[];
    fulfillment_type: FulfillmentType;
  }): Promise<ServerEstimateResponse> {
    return this.client.postJson<ServerEstimateResponse>("/bakery/estimate/", payload);
  }
}

export const bakeryApiService = new BakeryApiService();
