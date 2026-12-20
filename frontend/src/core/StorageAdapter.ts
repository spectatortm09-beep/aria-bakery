/**
 * Безопасная типизированная обёртка над localStorage.
 */
export class StorageAdapter<T> {
  private readonly key: string;

  constructor(key: string) {
    this.key = key;
  }

  public load(): T | null {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  public save(value: T): void {
    try {
      window.localStorage.setItem(this.key, JSON.stringify(value));
    } catch {
      // В приватном режиме хранилище может быть недоступно — не ломаем UX
    }
  }

  public clear(): void {
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // Игнорируем ошибку очистки
    }
  }
}
