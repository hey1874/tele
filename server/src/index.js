import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

import database from './config/db.js';
import { setupSocketHandlers } from './socket/handlers.js';
import filesRouter from './routes/files.js';
import messagesRouter from './routes/messages.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: NODE_ENV === 'production'
      ? false
      : true, // 开发环境允许所有来源，方便局域网访问
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(compression());
app.use(cors({
  origin: NODE_ENV === 'production'
    ? false
    : true, // 开发环境允许所有来源，方便局域网访问
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/files', filesRouter);
app.use('/api/messages', messagesRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Get server info (IP address)
app.get('/api/server-info', (req, res) => {
  res.json({
    ip: getLocalIpAddress(),
    port: PORT
  });
});

// Serve static files in production
if (NODE_ENV === 'production') {
  const clientDistPath = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDistPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Get local IP address
function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (!iface.internal && iface.family === 'IPv4') {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// Initialize database and start server
async function startServer() {
  try {
    // Initialize database
    await database.initialize();
    console.log('✓ Database initialized');

    // Clear old user sessions on server start
    await database.run('DELETE FROM users');
    console.log('✓ Old user sessions cleared');

    // Setup Socket.IO handlers
    setupSocketHandlers(io);
    console.log('✓ WebSocket handlers configured');

    // Start HTTP server
    httpServer.listen(PORT, () => {
      const localIp = getLocalIpAddress();

      console.log('\n' + '='.repeat(50));
      console.log('  🚀 Tele Server Running');
      console.log('='.repeat(50));
      console.log(`  Environment: ${NODE_ENV}`);
      console.log(`  Local:       http://localhost:${PORT}`);
      console.log(`  Network:     http://${localIp}:${PORT}`);
      console.log('='.repeat(50) + '\n');
      console.log('  Share the Network URL with others on your LAN!');
      console.log('  Press Ctrl+C to stop the server\n');
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('\nSIGTERM received, shutting down gracefully...');
      httpServer.close(async () => {
        await database.close();
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('\nSIGINT received, shutting down gracefully...');
      httpServer.close(async () => {
        await database.close();
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
