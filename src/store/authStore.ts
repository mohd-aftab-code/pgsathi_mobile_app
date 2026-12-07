import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { queryClient } from '../lib/queryClient';
import { unregisterDevicePushToken } from '../services/notificationService';

export interface User {
  id: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  role: string;
  avatar?: string | null;
  whatsappNumber?: string | null;
  whatsappOptIn?: boolean;
  messMenuEnabled?: boolean;
  expensesEnabled?: boolean;
  isVerified?: boolean;
  createdAt?: string;
  mustChangePassword?: boolean;
  isManager?: boolean;
  ownerId?: number;
  ownerName?: string;
  managerRole?: string;
  partnerId?: number;
  partnerStatus?: string;
  partnerCode?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (user: User, token: string) => Promise<void>;
  updateUser: (partial: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
  refreshProfile: () => Promise<User | null>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrated: false,

  login: async (user, token) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true, isHydrated: true });
  },

  updateUser: async (partial) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    await AsyncStorage.setItem('user', JSON.stringify(updated));
    set({ user: updated });
  },

  logout: async () => {
    await unregisterDevicePushToken();
    await queryClient.cancelQueries();
    queryClient.clear();
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('owner_selected_listing_id');
    set({ user: null, token: null, isAuthenticated: false, isHydrated: true });
  },

  loadSession: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      if (token && userStr) {
        set({ token, user: JSON.parse(userStr), isAuthenticated: true, isHydrated: true });
        // Refresh profile silently in background
        get().refreshProfile().catch(() => {});
      } else {
        set({ isHydrated: true });
      }
    } catch {
      set({ isHydrated: true });
    }
  },

  refreshProfile: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return null;
      const res = await api.get('/mobile/auth/me');
      if (res.data?.success && res.data?.user) {
        await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        set({ user: res.data.user, isAuthenticated: true });
        return res.data.user;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.status === 401) {
        await get().logout();
      }
      return null;
    }
  },
}));
