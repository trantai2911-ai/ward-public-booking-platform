import axios from 'axios';
import { env } from './config';

export const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Tenant-ID': env.VITE_DEFAULT_TENANT_ID,
  },
});

apiClient.interceptors.request.use((config) => {
  const requestId = crypto.randomUUID();
  config.headers['X-Request-ID'] = requestId;
  config.headers['X-Correlation-ID'] = requestId;
  return config;
});
