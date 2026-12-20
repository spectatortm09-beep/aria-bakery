# АриЯ — веб-приложение кондитерской-кафе (React + TypeScript + Django)

Локальный портфельный/демо-проект для кондитерской-кафе **«АриЯ»** (г. Георгиевск: ул. Пушкина, 68 и ул. Калинина, 105/1).

## Архитектура (Вариант 2: раздельный монорепо + ООП)

- **`backend/`** — Django + DRF:
  - `core/` — абстрактные модели (`SluggedNamedModel`, `TimeStampedModel`), обобщённый `BaseRepository`, доменные исключения и `NotificationService` (`LoggingNotificationService` по умолчанию, `TelegramNotificationService` готов к подключению через `.env`).
  - `apps/branches` — филиалы и их форматы (витрина на Пушкина vs полноценное кафе на Калинина).
  - `apps/menu` — категории, позиции и наличие/цены/стоп-лист по конкретным точкам.
  - `apps/bakery` — формы тортов, начинки с палитрой для разреза, декор, галерея работ и серверный `CakePriceCalculatorService`.
  - `apps/reviews` — отзывы гостей с Яндекс.Карт, 2ГИС и Telegram.
  - `apps/orders` — приём заявок (включая загрузку фото-референса) и удобная карточка в Django Admin.
- **`frontend/`** — React + TypeScript + Vite + Framer Motion:
  - `src/core/` — `ApiClient`, `BaseService`, `Formatters`, `StorageAdapter`.
  - `src/modules/` — `branches`, `menu`, `gallery` (каталог тортов с фото-переключением «Целый торт ↔ В разрезе»), `cake-builder` (упрощённая заявка на торт с `CakePriceCalculator`, `CakeDraftStore` и полем для особенной идеи/референса), `reviews`.
  - `src/shared/` — дизайн-система (тёплая бумага, красный кирпич, глубокая хвоя, меловые ценники), общие компоненты и анимации.

## Быстрый запуск локально

### 1. Backend (Django API + Admin)
```powershell
cd backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```
- API: `http://127.0.0.1:8000/api/v1/`
- Django Admin: `http://127.0.0.1:8000/admin/`
- Локальный вход: `admin` / `aria-admin-2026`

### 2. Frontend (React + TypeScript)
```powershell
cd frontend
npm.cmd run dev
```
- Сайт откроется на `http://localhost:5173` (запросы `/api` и `/media` проксируются на порт `8000`).

> Также можно запустить оба сервера сразу через `.\start-local.ps1` из корня проекта.

## Демо-изображения

Файлы в `backend/media/seed/` — временный единый визуальный сет в эстетике заведения (красный кирпич, дерево, глубокий зелёный). После согласования заменяются на реальные фотографии прямо через Django Admin без правок кода.

## Подключение Telegram позже

В `backend/.env` достаточно задать:
```env
NOTIFICATION_BACKEND=telegram
TELEGRAM_BOT_TOKEN=ваш_токен
TELEGRAM_CHAT_ID=id_чата_кондитера
```
