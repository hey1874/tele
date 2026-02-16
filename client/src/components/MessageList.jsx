import { useEffect, useRef } from 'react';
import MessageItem from './MessageItem';
import './MessageList.css';

export default function MessageList({ messages, currentUser, typingUser }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="no-messages">
          <p>还没有消息，快来发送第一条吧！</p>
        </div>
      ) : (
        messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            isOwnMessage={currentUser && message.userId === currentUser.id}
          />
        ))
      )}

      {typingUser && (
        <div className="typing-indicator">
          <span>{typingUser} 正在输入</span>
          <span className="dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
