import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from '../hooks/useToast.jsx';
import { getServerInfo } from '../utils/api';
import './LoginModal.css';

export default function LoginModal({ onJoin }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [serverUrl, setServerUrl] = useState('');
  const { success } = useToast();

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

  const copyServerUrl = () => {
    navigator.clipboard.writeText(serverUrl);
    success('服务器地址已复制！');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (nickname.trim().length < 2) {
      setError('昵称至少需要 2 个字符');
      return;
    }

    if (nickname.trim().length > 20) {
      setError('昵称不能超过 20 个字符');
      return;
    }

    // Save to localStorage
    localStorage.setItem('tele_nickname', nickname.trim());

    onJoin(nickname.trim());
  };

  return (
    <div className="login-modal-overlay">
      <div className="login-modal">
        <h1>欢迎使用 Tele</h1>
        <p>输入昵称加入聊天室</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="请输入昵称..."
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              setError('');
            }}
            autoFocus
            maxLength={20}
          />

          {error && <div className="error">{error}</div>}

          <button type="submit">加入聊天</button>
        </form>

        <div className="server-info-section">
          <div className="server-url-display">
            <span className="info-label">服务器地址：</span>
            <code className="url-text" onClick={copyServerUrl} title="点击复制">
              {serverUrl}
            </code>
          </div>

          <button
            type="button"
            className="qr-toggle-button"
            onClick={() => setShowQR(!showQR)}
          >
            {showQR ? '隐藏二维码' : '显示二维码'}
          </button>

          {showQR && (
            <div className="qr-code-container">
              <QRCodeSVG
                value={serverUrl}
                size={150}
                level="M"
                includeMargin={true}
              />
              <p className="qr-hint">扫描二维码在其他设备访问</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
