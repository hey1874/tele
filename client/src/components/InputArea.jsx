import { useState, useRef, useEffect } from 'react';
import { useToast } from '../hooks/useToast.jsx';
import { uploadFile } from '../utils/api';
import './InputArea.css';

export default function InputArea({ onSendMessage, onTyping }) {
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { error: showError } = useToast();

  // 清理定时器防止内存泄漏
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleSendText = () => {
    if (!message.trim()) return;

    // Detect if it's code (wrapped in triple backticks)
    const codeMatch = message.match(/```(\w+)?\n([\s\S]+?)```/);

    if (codeMatch) {
      // It's code
      const language = codeMatch[1] || 'javascript';
      const code = codeMatch[2].trim();

      onSendMessage({
        type: 'code',
        content: code,
        language
      });
    } else {
      // It's text
      onSendMessage({
        type: 'text',
        content: message
      });
    }

    setMessage('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    } else {
      // Trigger typing indicator
      if (onTyping) {
        onTyping();
      }

      // Debounce typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        // Stop typing indicator after 2 seconds
      }, 2000);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadProgress(0);

      const result = await uploadFile(file, (progress) => {
        setUploadProgress(progress);
      });

      onSendMessage({
        type: 'file',
        fileName: result.file.fileName,
        fileSize: result.file.fileSize,
        filePath: result.file.relativePath,
        mimeType: result.file.mimeType
      });

      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    } catch (error) {
      console.error('Error uploading file:', error);
      showError('文件上传失败');
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="input-area">
      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <span>{uploadProgress}%</span>
        </div>
      )}

      <div className="input-container">
        <button
          className="file-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="上传文件"
        >
          📎
        </button>

        <textarea
          className="message-input"
          placeholder="输入消息...（使用 ```语言名 发送代码）"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={uploading}
          rows={3}
        />

        <button
          className="send-button"
          onClick={handleSendText}
          disabled={!message.trim() || uploading}
        >
          发送
        </button>

        <input
          ref={fileInputRef}
          type="file"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          accept="image/*,text/*,application/pdf"
        />
      </div>

      <div className="input-hint">
        按 Enter 发送，Shift+Enter 换行。使用 ```语言名...``` 发送代码块。
      </div>
    </div>
  );
}
