import { v4 as uuidv4 } from 'uuid';
import database from '../config/db.js';

// Store online users: socketId -> user
const onlineUsers = new Map();

export function setupSocketHandlers(io) {
  io.on('connection', async (socket) => {
    console.log('New client connected:', socket.id);

    // Handle user join
    socket.on('user:join', async ({ nickname }) => {
      try {
        // Validate nickname
        if (!nickname || nickname.length < 2 || nickname.length > 20) {
          socket.emit('error', { message: 'Nickname must be between 2 and 20 characters' });
          return;
        }

        const userId = uuidv4();
        const now = Date.now();
        const ipAddress = socket.handshake.address;

        const user = {
          id: userId,
          nickname,
          socketId: socket.id,
          ipAddress,
          connectedAt: now,
          lastActiveAt: now
        };

        // 先删除可能存在的旧记录（防止重复连接）
        await database.run('DELETE FROM users WHERE socketId = ?', [socket.id]);

        // Store in database
        await database.run(
          'INSERT INTO users (id, nickname, socketId, ipAddress, connectedAt, lastActiveAt) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, user.nickname, user.socketId, user.ipAddress, user.connectedAt, user.lastActiveAt]
        );

        // Store in memory
        onlineUsers.set(socket.id, user);

        // Send user joined event to the connecting user
        socket.emit('user:joined', {
          user,
          users: Array.from(onlineUsers.values())
        });

        // Broadcast to others
        socket.broadcast.emit('users:online', {
          users: Array.from(onlineUsers.values())
        });

        // Send recent message history (last 100 messages)
        const messages = await database.all(
          'SELECT * FROM messages ORDER BY createdAt DESC LIMIT 100'
        );
        socket.emit('message:history', {
          messages: messages.reverse() // Oldest first
        });

        console.log(`User joined: ${nickname} (${socket.id})`);
      } catch (error) {
        console.error('Error in user:join:', error);
        socket.emit('error', { message: 'Failed to join chat' });
      }
    });

    // Handle message send
    socket.on('message:send', async (data) => {
      try {
        const user = onlineUsers.get(socket.id);
        if (!user) {
          socket.emit('error', { message: 'You must join first' });
          return;
        }

        const { type, content, language, fileName, fileSize, filePath, mimeType } = data;

        // Validate message type
        if (!['text', 'file', 'code'].includes(type)) {
          socket.emit('error', { message: 'Invalid message type' });
          return;
        }

        const messageId = uuidv4();
        const now = Date.now();

        const message = {
          id: messageId,
          userId: user.id,
          nickname: user.nickname,
          type,
          content: content || null,
          language: language || null,
          fileName: fileName || null,
          fileSize: fileSize || null,
          filePath: filePath || null,
          mimeType: mimeType || null,
          createdAt: now
        };

        // Store in database
        await database.run(
          'INSERT INTO messages (id, userId, nickname, type, content, language, fileName, fileSize, filePath, mimeType, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [message.id, message.userId, message.nickname, message.type, message.content, message.language, message.fileName, message.fileSize, message.filePath, message.mimeType, message.createdAt]
        );

        // Broadcast to all clients (including sender)
        io.emit('message:new', { message });

        // Update user's last active time
        await database.run(
          'UPDATE users SET lastActiveAt = ? WHERE socketId = ?',
          [now, socket.id]
        );
        user.lastActiveAt = now;

      } catch (error) {
        console.error('Error in message:send:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicator
    socket.on('user:typing', () => {
      const user = onlineUsers.get(socket.id);
      if (user) {
        socket.broadcast.emit('user:typing', { nickname: user.nickname });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      try {
        const user = onlineUsers.get(socket.id);
        if (user) {
          // Remove from database
          await database.run('DELETE FROM users WHERE socketId = ?', [socket.id]);

          // Remove from memory
          onlineUsers.delete(socket.id);

          // Notify others
          io.emit('user:left', {
            userId: user.id,
            nickname: user.nickname
          });

          io.emit('users:online', {
            users: Array.from(onlineUsers.values())
          });

          console.log(`User disconnected: ${user.nickname} (${socket.id})`);
        }
      } catch (error) {
        console.error('Error in disconnect:', error);
      }
    });
  });

  return io;
}

export function getOnlineUsers() {
  return Array.from(onlineUsers.values());
}
