import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_PORT = process.env.EXPO_PUBLIC_API_PORT || '3005';
const DEV_HOST = Constants.expoConfig?.hostUri?.split(':')[0];

const DEFAULT_API_URL =
  Platform.OS === 'web'
    ? `http://localhost:${BACKEND_PORT}/api`
    : DEV_HOST
    ? `http://${DEV_HOST}:${BACKEND_PORT}/api`
    : Platform.OS === 'android'
    ? `http://10.0.2.2:${BACKEND_PORT}/api`
    : `http://localhost:${BACKEND_PORT}/api`;

export const API_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;
export const WEB_URL = API_URL.replace(/\/api\/?$/, '');

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extractErrorMessage(err: any, fallback = 'Something went wrong'): string {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

const MEDIA_BASE_URL = process.env.EXPO_PUBLIC_MEDIA_URL || 'https://pgsathi.in';

export function resolveImageUrl(url?: string | null, fallback?: string): string {
  if (!url) return fallback || '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const clean = url.startsWith('/') ? url : `/${url}`;
  if (clean.startsWith('/uploads/') || clean.startsWith('/images/')) {
    return `${MEDIA_BASE_URL}${clean}`;
  }
  return `${WEB_URL}${clean}`;
}

export function buildWhatsAppUrl(phone?: string | null, text?: string): string | null {
  const digits = String(phone || '').replace(/\D/g, '');
  const clean10 = digits.slice(-10);
  if (clean10.length !== 10) return null;
  const qs = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/91${clean10}${qs}`;
}
