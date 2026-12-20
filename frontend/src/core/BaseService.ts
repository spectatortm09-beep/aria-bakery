import { ApiClient, apiClient } from "./ApiClient";

/**
 * Базовый класс для всех доменных API-сервисов фронтенда.
 */
export abstract class BaseService {
  protected readonly client: ApiClient;

  constructor(client: ApiClient = apiClient) {
    this.client = client;
  }
}
