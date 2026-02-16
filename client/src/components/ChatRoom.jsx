import { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useSocket } from '../hooks/useSocket';
import { useTheme } from '../hooks/useTheme.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { getServerInfo } from '../utils/api';
import MessageList from './MessageList';
import InputArea from './InputArea';
import UserList from './UserList';
import './ChatRoom.css';

export default function ChatRoom() {
  const {
    socket,
    connected,
    users,
    currentUser,
    sendMessage,
    sendTyping
  } = useSocket();

  const { theme, toggleTheme } = useTheme();
  const { success } = useToast();
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [serverUrl, setServerUrl] = useState('');
  const typingTimeoutRef = useRef(null);

  // 获取服务器地址（使用实际 IP，前端端口）
  useEffect(() => {
    async function fetchServerUrl() {
      const info = await getServerInfo();
      const protocol = window.location.protocol;
      const frontendPort = window.location.port || '80';
      const url = `${protocol}//${info.ip}:${frontendPort}`;
      setServerUrl(url);
    }
    fetchServerUrl();
  }, []);

  useEffect(() => {
    // Listen for new messages
    socket.on('message:new', ({ message }) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for message history
    socket.on('message:history', ({ messages }) => {
      setMessages(messages);
    });

    // Listen for typing indicator
    socket.on('user:typing', ({ nickname }) => {
      setTypingUser(nickname);

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Hide typing indicator after 2 seconds
      typingTimeoutRef.current = setTimeout(() => {
        setTypingUser(null);
      }, 2000);
    });

    return () => {
      // 清理事件监听器
      socket.off('message:new');
      socket.off('message:history');
      socket.off('user:typing');

      // 清理定时器防止内存泄漏
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [socket]);

  const handleSendMessage = (data) => {
    sendMessage(data);
  };

  const handleTyping = () => {
    sendTyping();
  };

  return (
    <div className="chat-room">
      <header className="chat-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Tele</h1>
            <div className="server-info">
              <span className="server-label">服务器地址：</span>
              <code className="server-address" onClick={() => {
                navigator.clipboard.writeText(serverUrl);
                success('服务器地址已复制！');
              }} title="点击复制服务器地址">
                {serverUrl ? serverUrl.replace(/^https?:\/\//, '') : 'localhost:3001'}
              </code>
              <button
                className="qr-button"
                onClick={() => setShowQRModal(true)}
                title="显示二维码"
              >
                📱
              </button>
            </div>
          </div>
          <div className="header-right">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === 'light' ? '切换到暗黑模式' : '切换到明亮模式'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <div className="connection-status">
              <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`} />
              {connected ? '已连接' : '未连接'}
            </div>
          </div>
        </div>
      </header>

      <div className="chat-main">
        <div className="chat-content">
          <MessageList
            messages={messages}
            currentUser={currentUser}
            typingUser={typingUser}
          />
          <InputArea
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
          />
        </div>

        <UserList users={users} currentUser={currentUser} />
      </div>

      {/* 二维码弹窗 */}
      {showQRModal && (
        <div className="qr-modal-overlay" onClick={() => setShowQRModal(false)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="qr-modal-header">
              <h2>扫码访问</h2>
              <button className="close-button" onClick={() => setShowQRModal(false)}>
                ✕
              </button>
            </div>
            <div className="qr-modal-content">
              <QRCodeSVG
                value={serverUrl}
                size={200}
                level="M"
                includeMargin={true}
              />
              <div className="server-url-info">
                <p className="url-label">服务器地址：</p>
                <code className="url-display" onClick={() => {
                  navigator.clipboard.writeText(serverUrl);
                  success('地址已复制！');
                }}>
                  {serverUrl}
                </code>
              </div>
              <p className="qr-hint">使用手机或其他设备扫描二维码访问</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
