import axios from 'axios';
import { sessionStore } from '../store/session';

const fallbackBaseUrl = 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || fallbackBaseUrl,
  timeout: 8000
});

export const navigation = {
  assign(url) {
    window.location.assign(url);
  }
};

api.interceptors.request.use((config) => {
  const token = sessionStore.getToken();

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      const redirect = `${window.location.pathname}${window.location.search}`;
      sessionStore.clear();
      navigation.assign(`/login?reason=session-expired&redirect=${encodeURIComponent(redirect)}`);
    }

    return Promise.reject(error);
  }
);
