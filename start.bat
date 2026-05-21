@echo off
echo ====================================
echo   AI Nexus - 本地啟動
echo ====================================
echo.

:: 啟動後端 (新視窗)
echo [1/2] 啟動後端 API (port 8000)...
start "AI Nexus Backend" cmd /k "cd /d "%~dp0backend" && uvicorn main:app --reload --port 8000"

:: 等待後端啟動
timeout /t 3 /nobreak >nul

:: 啟動前端 (新視窗)
echo [2/2] 啟動前端 (port 3000)...
start "AI Nexus Frontend" cmd /k "cd /d "%~dp0" && npm run dev"

echo.
echo ====================================
echo   已開啟兩個視窗：
echo   後端: http://localhost:8000
echo   前端: http://localhost:3000
echo   文件: http://localhost:8000/docs
echo ====================================
echo.
echo   按任意鍵關閉此視窗...
pause >nul
