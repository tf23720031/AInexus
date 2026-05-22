@echo off
echo ====================================
echo   AI Nexus - 本地啟動
echo ====================================
echo.

echo [1/3] 安裝後端套件...
cd /d "%~dp0backend"
pip install -r requirements.txt --quiet
cd /d "%~dp0"

echo [2/3] 啟動後端 API (port 8000)...
start "AI Nexus Backend" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --reload --port 8000"

timeout /t 3 /nobreak >nul

echo [3/3] 啟動前端 (port 3000)...
start "AI Nexus Frontend" cmd /k "cd /d "%~dp0" && npm run dev"

echo.
echo ====================================
echo   後端: http://localhost:8000
echo   前端: http://localhost:3000
echo ====================================
echo.
pause
