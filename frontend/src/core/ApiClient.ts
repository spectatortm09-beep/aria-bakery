/**
 * Ошибка взаимодействия с backend API в едином формате Django DRF.
 */
export class DomainApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code = "api_error",
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "DomainApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Объектно-ориентированный HTTP-клиент для всех сервисов фронтенда.
 */
export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl = "/api/v1") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalized}`, window.location.origin);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          url.searchParams.set(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.ok) {
      return (await response.json()) as T;
    }

    let message = "Не удалось связаться с сервером. Попробуйте ещё раз.";
    let code = "http_error";
    let details: Record<string, unknown> | undefined;

    try {
      const data = await response.json();
      if (data?.error) {
        message = data.error.message || message;
        code = data.error.code || code;
        details = data.error.details;
      }
    } catch {
      // Ответ не в JSON — оставляем дружелюбное сообщение по умолчанию
    }

    throw new DomainApiError(message, response.status, code, details);
  }

  public async get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    const response = await fetch(this.buildUrl(path, params), {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    return this.handleResponse<T>(response);
  }

  public async postJson<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(this.buildUrl(path), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    return this.handleResponse<T>(response);
  }

  public async postForm<T>(path: string, formData: FormData): Promise<T> {
    const response = await fetch(this.buildUrl(path), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    });
    return this.handleResponse<T>(response);
  }
}

/** Общий экземпляр клиента для всего приложения. */
export const apiClient = new ApiClient("/api/v1");
