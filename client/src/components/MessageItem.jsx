import dayjs from 'dayjs';
import CodeBlock from './CodeBlock';
import { getFileUrl } from '../utils/api';
import './MessageItem.css';

export default function MessageItem({ message, isOwnMessage }) {
  const formatTime = (timestamp) => {
    return dayjs(timestamp).format('HH:mm');
  };

  const renderContent = () => {
    switch (message.type) {
      case 'text':
        return <div className="message-text">{message.content}</div>;

      case 'code':
        return (
          <CodeBlock
            code={message.content}
            language={message.language || 'javascript'}
          />
        );

      case 'file':
        const fileUrl = getFileUrl(message.filePath);
        const isImage = message.mimeType?.startsWith('image/');

        return (
          <div className="message-file">
            {isImage ? (
              <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                <img src={fileUrl} alt={message.fileName} className="file-image" />
              </a>
            ) : (
              <a href={fileUrl} download className="file-link">
                <div className="file-icon">📄</div>
                <div className="file-info">
                  <div className="file-name">{message.fileName}</div>
                  <div className="file-size">
                    {(message.fileSize / 1024).toFixed(2)} KB
                  </div>
                </div>
              </a>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`message-item ${isOwnMessage ? 'own' : ''}`}>
      <div className="message-header">
        <span className="message-nickname">{message.nickname}</span>
        <span className="message-time">{formatTime(message.createdAt)}</span>
      </div>
      <div className="message-content">
        {renderContent()}
      </div>
    </div>
  );
}
