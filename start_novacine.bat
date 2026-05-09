@echo off
title NovaCine - He thong tu dong khoi chay
echo --------------------------------------------------
echo 🔥 DANG KHOI DONG NOVACINE...
echo --------------------------------------------------

:: Khoi dong Backend
cd /d "%~dp0backend"
start "NovaCine BACKEND" node server.js

:: Khoi dong Frontend
cd /d "%~dp0frontend"
start "NovaCine FRONTEND" node node_modules/vite/bin/vite.js --host

echo.
echo ✅ TAT CA DA DUOC KHOI DONG!
echo 🌐 Web: http://localhost:5173
echo ⚙️  Backend: http://localhost:5000
echo.
echo [Luu y]: Khong duoc tat cac cua so terminal vua hien len.
echo [Meo]: Anh hay de file nay vao thu muc Startup cua Windows de tu chay khi mo may.
pause
