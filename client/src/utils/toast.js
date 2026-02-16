// Global toast service for use outside of React components
let toastHandler = null;

export function setToastHandler(handler) {
  toastHandler = handler;
}

export function toast(message, type = 'info', duration = 3000) {
  if (toastHandler) {
    toastHandler(message, type, duration);
  } else {
    console.warn('Toast handler not set:', message);
  }
}

export const toastSuccess = (message, duration) => toast(message, 'success', duration);
export const toastError = (message, duration) => toast(message, 'error', duration);
export const toastWarning = (message, duration) => toast(message, 'warning', duration);
export const toastInfo = (message, duration) => toast(message, 'info', duration);
