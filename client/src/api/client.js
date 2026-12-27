import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export const TOKEN_STORAGE_KEY = 'vitaflow_token';

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      const url = error.config?.url || '';
      const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthAttempt) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        window.dispatchEvent(new CustomEvent('vitaflow:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'დაფიქსირდა შეცდომა — სცადეთ თავიდან') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'მოთხოვნას ზედმეტი დრო დასჭირდა — შეამოწმეთ კავშირი';
  }
  if (error?.message === 'Network Error') {
    return 'სერვერთან დაკავშირება ვერ მოხერხდა — შეამოწმეთ ინტერნეტი ან Back-End სერვერი';
  }
  return fallback;
}
