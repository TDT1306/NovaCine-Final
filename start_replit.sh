#!/bin/bash

echo "🚀 Khởi động NovaCine trên Replit..."

# 1. Cài đặt dependencies cho Backend
echo "📦 Đang cài đặt Backend..."
cd backend && npm install &

# 2. Cài đặt dependencies cho Frontend
echo "📦 Đang cài đặt Frontend..."
cd ../frontend && npm install &

wait

# 3. Chạy Backend ở port 5000
echo "🔥 Khởi động Backend Server..."
cd ../backend && npm start &

# 4. Chạy Frontend ở port 5173
echo "🌐 Khởi động Frontend Client..."
cd ../frontend && npm run dev -- --host 0.0.0.0
