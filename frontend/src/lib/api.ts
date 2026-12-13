import axios from 'axios';
import { getToken } from './session';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5249/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Oturum düşerse AuthProvider dinler, çıkış yapar ve kullanıcıyı bilgilendirir.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && getToken()) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(err);
  },
);
