import { BaseService } from "../../core/BaseService";
import type { ReviewItem } from "./types";

export class ReviewApiService extends BaseService {
  public async getReviews(branchSlug?: string): Promise<ReviewItem[]> {
    return this.client.get<ReviewItem[]>("/reviews/", {
      branch: branchSlug,
    });
  }
}

export const reviewApiService = new ReviewApiService();
