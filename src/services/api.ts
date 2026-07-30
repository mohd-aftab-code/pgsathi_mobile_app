import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// For local testing on emulator, use your machine's local IP or 10.0.2.2 for Android
const API_URL = 'http://192.168.1.10:3000/api'; 

export const api = axios.create({
  baseURL: API_URL,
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
