#!/usr/bin/env bash
set -euo pipefail

# Деплой проекта АриЯ на VPS (вызывается из GitHub Actions или вручную).
# Никаких git clean — живые .env, db.sqlite3 и загруженные media/ не затрагиваются.

APP_DIR="/var/www/aria"
BACKEND_DIR="$APP_DIR/backend"
FRONTEND_DIR="$APP_DIR/frontend"

echo "==> [1/4] Подтягиваем свежий код из origin/main..."
cd "$APP_DIR"
git pull --ff-only origin main

echo "==> [2/4] Обновляем бэкенд (зависимости, миграции, статика)..."
cd "$BACKEND_DIR"
if [ -x "$BACKEND_DIR/.venv/bin/python" ]; then
  VENV_PY="$BACKEND_DIR/.venv/bin/python"
elif [ -x "$APP_DIR/.venv/bin/python" ]; then
  VENV_PY="$APP_DIR/.venv/bin/python"
else
  echo "Не найдено виртуальное окружение .venv в $BACKEND_DIR или $APP_DIR" >&2
  exit 1
fi

export DJANGO_SETTINGS_MODULE="${DJANGO_SETTINGS_MODULE:-config.settings.sqlite_prod}"
"$VENV_PY" -m pip install -q -r requirements.txt
"$VENV_PY" manage.py migrate --noinput
"$VENV_PY" manage.py collectstatic --noinput

echo "==> [3/4] Собираем фронтенд..."
cd "$FRONTEND_DIR"
npm ci --no-audit --no-fund
npm run build

echo "==> [4/4] Перезапускаем aria-backend..."
systemctl restart aria-backend
systemctl is-active --quiet aria-backend

echo "Деплой завершён успешно."
