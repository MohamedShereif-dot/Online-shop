import axios from 'axios';
import { APP_CONFIG } from './api';

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

const apiClient = axios.create();

apiClient.interceptors.request.use((config) => {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem(APP_CONFIG.TOKEN_KEY)
      : null;

  if (token && !config.headers?.token) {
    config.headers = config.headers || {};
    config.headers.token = token;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthRequest = requestUrl.includes('/auth/');

    if (
      status === 401 &&
      !isAuthRequest &&
      typeof window !== 'undefined' &&
      localStorage.getItem(APP_CONFIG.TOKEN_KEY)
    ) {
      localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }

    return Promise.reject(error);
  }
);

export default apiClient;
