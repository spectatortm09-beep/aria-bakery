# Скрипт запуска локального backend (Django) и frontend (Vite) в отдельных окнах PowerShell
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; .\.venv\Scripts\python.exe manage.py runserver 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm.cmd run dev"

Write-Host "АриЯ запускается локально:" -ForegroundColor Green
Write-Host "  Сайт:    http://localhost:5173"
Write-Host "  API:     http://127.0.0.1:8000/api/v1/"
Write-Host "  Админка: http://127.0.0.1:8000/admin/  (admin / aria-admin-2026)"
