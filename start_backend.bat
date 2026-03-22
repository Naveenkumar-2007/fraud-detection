@echo off
title Insider Threat - Backend API
echo Starting FastAPI backend on http://127.0.0.1:8000 ...
echo.

:: Activate virtual environment if it exists
if exist ".venv\Scripts\activate.bat" (
    call .venv\Scripts\activate.bat
)

uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause
