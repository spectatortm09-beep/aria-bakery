import { BaseService } from "../../core/BaseService";
import type { Branch } from "./types";

/**
 * Сервис получения списка и карточек точек сети «АриЯ».
 */
export class BranchApiService extends BaseService {
  public async getBranches(): Promise<Branch[]> {
    return this.client.get<Branch[]>("/branches/");
  }
}

export const branchApiService = new BranchApiService();
