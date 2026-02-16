import axios from 'axios';

// 动态获取 API 基础地址，支持局域网访问
function getApiBaseUrl() {
  // 如果有环境变量配置，优先使用
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // 使用当前访问的主机名和协议，后端端口固定为 3001
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;
  return `${protocol}//${hostname}:3001/api`;
}

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
});

// Upload file
export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    }
  });

  return response.data;
}

// Get messages
export async function getMessages(limit = 100, offset = 0) {
  const response = await api.get('/messages', {
    params: { limit, offset }
  });
  return response.data;
}

// Get file URL
export function getFileUrl(filePath) {
  if (!filePath) return null;

  // filePath format: "2026-02-15/123456-filename.jpg"
  const parts = filePath.split('/');
  if (parts.length === 2) {
    return `${API_BASE_URL}/files/${parts[0]}/${parts[1]}`;
  }
  return null;
}

// Get server info (IP address and port)
export async function getServerInfo() {
  try {
    const response = await api.get('/server-info');
    return response.data;
  } catch (error) {
    console.error('Failed to get server info:', error);
    // Fallback to localhost
    return { ip: 'localhost', port: 3001 };
  }
}

export default api;
