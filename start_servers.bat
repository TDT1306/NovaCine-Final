@echo off
echo ===================================================
echo   NOVACINE - DANG KHOI DONG SERVER...
echo ===================================================

echo [1/2] Dang mo Backend (Port 5000)...
start "Backend - NovaCine" cmd /k "cd /d "d:\code\web xem phim\backend" && node server.js"

timeout /t 3 /nobreak >nul

echo [2/2] Dang mo Frontend (Port 5173)...
start "Frontend - NovaCine" cmd /k "cd /d "d:\code\web xem phim\frontend" && npm run dev"

echo.
echo ===================================================
echo  Da mo 2 cua so! Cho 5 giay roi truy cap:
echo  http://localhost:5173
echo ===================================================
timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"
