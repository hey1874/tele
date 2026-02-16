#!/bin/bash

# Tele 开发环境启动脚本

set -e

echo "=================================================="
echo "  🚀 启动 Tele 开发环境"
echo "=================================================="

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: Node.js 未安装"
    echo "请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js 版本: $(node -v)"

# 安装后端依赖
echo ""
echo "📦 安装后端依赖..."
cd server
if [ ! -d "node_modules" ]; then
    npm install
else
    echo "✓ 后端依赖已安装"
fi

# 安装前端依赖
echo ""
echo "📦 安装前端依赖..."
cd ../client
if [ ! -d "node_modules" ]; then
    npm install
else
    echo "✓ 前端依赖已安装"
fi

cd ..

# 启动服务
echo ""
echo "=================================================="
echo "  🎉 开始启动服务..."
echo "=================================================="
echo ""

# 使用 trap 捕获 Ctrl+C 信号
trap 'echo ""; echo "正在停止服务..."; kill 0' SIGINT

# 启动后端 (后台)
echo "启动后端服务器..."
cd server
npm run dev &
SERVER_PID=$!

# 等待后端启动
sleep 3

# 启动前端 (后台)
echo "启动前端开发服务器..."
cd ../client
npm run dev &
CLIENT_PID=$!

echo ""
echo "=================================================="
echo "  ✅ 服务启动成功！"
echo "=================================================="
echo "  后端: http://localhost:3001"
echo "  前端: http://localhost:5173"
echo ""
echo "  按 Ctrl+C 停止所有服务"
echo "=================================================="

# 等待所有后台进程
wait
