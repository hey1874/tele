# Tele - 局域网文件/消息传输工具

一个简单易用的局域网实时聊天和文件传输工具，支持文本消息、代码高亮显示、文件上传下载，以及历史记录保存。

## 功能特性

- ✅ **实时文本聊天** - 基于 WebSocket 的实时消息传递
- ✅ **文件上传/下载** - 支持图片、文档、代码文件等多种格式
- ✅ **代码高亮显示** - 自动识别代码语言并进行语法高亮
- ✅ **历史记录** - 所有消息和文件永久保存在 SQLite 数据库
- ✅ **在线用户列表** - 实时显示当前在线用户
- ✅ **简单认证** - 仅需输入昵称即可加入聊天
- ✅ **响应式设计** - 支持桌面和移动设备
- ✅ **暗黑模式** - 一键切换明亮/暗黑主题，主题选择自动保存
- ✅ **Toast 通知** - 优雅的消息提示，替代原生 alert 弹窗
- ✅ **流畅动画** - 消息发送/接收动画，提升用户体验
- ✅ **二维码分享** - 快速在其他设备上访问应用
- ✅ **Docker 支持** - 一键部署生产环境

## 技术栈

**后端:**
- Node.js + Express
- Socket.IO (WebSocket 实时通信)
- SQLite (数据持久化)
- Multer (文件上传)

**前端:**
- React 18
- Vite (构建工具)
- Socket.IO Client
- React Syntax Highlighter (代码高亮)

## 快速开始

### 方式一：使用一键启动脚本（推荐）

**开发环境：**
```bash
./start-dev.sh
```

启动后访问 http://localhost:5173

**生产环境（Docker）：**
```bash
./start-prod.sh
```

启动后访问 http://localhost

### 方式二：手动安装

#### 前置要求

- Node.js 18+ 或 Bun (开发环境)
- Docker + Docker Compose (生产环境)

#### 安装

```bash
# 克隆项目
cd tele

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 开发环境运行

在两个终端窗口中分别运行：

**终端 1 - 启动后端服务器:**
```bash
cd server
npm run dev
```

服务器将在 `http://localhost:3001` 启动，并显示局域网 IP 地址。

**终端 2 - 启动前端开发服务器:**
```bash
cd client
npm run dev
```

前端将在 `http://localhost:5173` 启动。

### 生产环境部署

```bash
# 1. 构建前端
cd client
npm run build

# 2. 启动后端服务器（会自动提供前端静态文件）
cd ../server
NODE_ENV=production npm start
```

访问 `http://localhost:3001` 即可使用应用。

## 局域网访问

服务器启动后会显示类似信息：

```
==================================================
  🚀 Tele Server Running
==================================================
  Environment: development
  Local:       http://localhost:3001
  Network:     http://192.168.1.100:3001
==================================================

  Share the Network URL with others on your LAN!
```

局域网内的其他设备可以通过 **Network URL** (如 `http://192.168.1.100:3001`) 访问应用。

## 使用说明

### 发送文本消息

直接在输入框输入文字，按 Enter 发送。使用 Shift+Enter 换行。

### 发送代码

使用三个反引号包裹代码，并指定语言：

```
\`\`\`javascript
function hello() {
  console.log('Hello World');
}
\`\`\`
```

支持的语言：JavaScript, Python, Java, C++, Go, HTML, CSS 等。

### 上传文件

点击输入框左侧的 📎 按钮，选择要上传的文件。

支持的文件类型：
- 图片: JPG, PNG, GIF, WebP, SVG
- 文档: PDF, TXT
- 代码: JS, PY, JAVA, HTML, CSS, JSON, XML 等

文件大小限制：50MB

## 项目结构

```
tele/
├── server/                      # 后端
│   ├── src/
│   │   ├── index.js            # 服务器入口
│   │   ├── config/db.js        # 数据库配置
│   │   ├── socket/handlers.js  # WebSocket 处理
│   │   ├── routes/             # API 路由
│   │   └── middleware/         # 中间件
│   ├── uploads/                # 文件存储
│   ├── database/               # SQLite 数据库
│   └── package.json
│
└── client/                      # 前端
    ├── src/
    │   ├── App.jsx             # 主应用
    │   ├── components/         # React 组件
    │   ├── hooks/              # 自定义 Hooks
    │   └── services/           # API 服务
    └── package.json
```

## Docker 部署

### 使用一键脚本（推荐）

```bash
./start-prod.sh
```

### 手动使用 Docker Compose

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 配置说明

数据库和上传文件通过 Docker volumes 持久化，确保数据不丢失。

## 环境变量配置

在 `server/.env` 中配置（可选）：

```env
PORT=3001                        # 服务器端口
NODE_ENV=development             # 环境模式
MAX_FILE_SIZE=52428800           # 最大文件大小 (50MB)
DB_PATH=./database/tele.db       # 数据库路径
UPLOAD_DIR=./uploads             # 文件上传目录
```

## API 文档

### WebSocket 事件

**客户端 → 服务端:**
- `user:join` - 用户加入
- `message:send` - 发送消息
- `user:typing` - 正在输入

**服务端 → 客户端:**
- `user:joined` - 用户已加入
- `message:new` - 新消息
- `message:history` - 历史消息
- `users:online` - 在线用户列表
- `user:left` - 用户离开

### HTTP API

- `POST /api/files/upload` - 上传文件
- `GET /api/files/:date/:filename` - 下载文件
- `GET /api/messages` - 获取消息历史

## 故障排除

### 无法连接到服务器

1. 确保后端服务器正在运行
2. 检查防火墙设置，确保端口 3001 未被阻止
3. 确认局域网 IP 地址正确

### 文件上传失败

1. 检查文件大小是否超过 50MB
2. 确认文件类型是否支持
3. 检查 `server/uploads/` 目录权限

### 消息未实时更新

1. 检查浏览器控制台是否有 WebSocket 连接错误
2. 确认 Socket.IO 连接状态（右上角绿点）
3. 尝试刷新页面重新连接

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！
