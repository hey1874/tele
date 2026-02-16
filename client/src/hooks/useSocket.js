import { useState, useEffect, useCallback } from 'react';
import { getSocket } from '../services/socket';
import { toastError } from '../utils/toast';

export function useSocket() {
  const [socket] = useState(() => getSocket());
  const [connected, setConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Connection events
    socket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnected(false);
    });

    // User events
    socket.on('user:joined', ({ user, users }) => {
      setCurrentUser(user);
      setUsers(users);
    });

    socket.on('users:online', ({ users }) => {
      setUsers(users);
    });

    socket.on('user:left', ({ userId, nickname }) => {
      console.log(`${nickname} left`);
      setUsers(prev => prev.filter(u => u.id !== userId));
    });

    // Error handling
    socket.on('error', ({ message }) => {
      console.error('Socket error:', message);
      toastError(message);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('user:joined');
      socket.off('users:online');
      socket.off('user:left');
      socket.off('error');
    };
  }, [socket]);

  const connect = useCallback(() => {
    if (!socket.connected) {
      socket.connect();
    }
  }, [socket]);

  const disconnect = useCallback(() => {
    if (socket.connected) {
      socket.disconnect();
    }
  }, [socket]);

  const joinChat = useCallback((nickname) => {
    socket.emit('user:join', { nickname });
  }, [socket]);

  const sendMessage = useCallback((data) => {
    socket.emit('message:send', data);
  }, [socket]);

  const sendTyping = useCallback(() => {
    socket.emit('user:typing');
  }, [socket]);

  return {
    socket,
    connected,
    users,
    currentUser,
    connect,
    disconnect,
    joinChat,
    sendMessage,
    sendTyping
  };
}
