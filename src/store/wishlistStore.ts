import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toggleSaveListing } from '../services/listingService';
import { queryClient } from '../lib/queryClient';

const GUEST_WISHLIST_KEY = 'guest_wishlist_ids';

interface WishlistState {
  guestIds: number[];
  hydrated: boolean;
  loadWishlist: () => Promise<void>;
  toggleGuestId: (id: number | string) => Promise<boolean>;
  toggleWishlist: (id: number | string, isAuthenticated: boolean) => Promise<boolean>;
  syncGuestToAccount: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  guestIds: [],
  hydrated: false,

  loadWishlist: async () => {
    try {
      const raw = await AsyncStorage.getItem(GUEST_WISHLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const ids = Array.isArray(parsed)
        ? parsed.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
        : [];
      set({ guestIds: ids, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  toggleGuestId: async (rawId) => {
    const id = Number(rawId);
    if (!Number.isFinite(id) || id <= 0) return false;
    const current = get().guestIds;
    const exists = current.includes(id);
    const next = exists ? current.filter((x) => x !== id) : [id, ...current];
    set({ guestIds: next });
    await AsyncStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next)).catch(() => {});
    return !exists;
  },

  toggleWishlist: async (rawId, isAuthenticated) => {
    const id = Number(rawId);
    if (!Number.isFinite(id) || id <= 0) return false;

    if (!isAuthenticated) {
      return get().toggleGuestId(id);
    }

    const res = await toggleSaveListing(id);
    queryClient.invalidateQueries({ queryKey: ['tenant-saved'] });
    queryClient.invalidateQueries({ queryKey: ['listing', String(id)] });
    return Boolean(res?.saved);
  },

  syncGuestToAccount: async () => {
    const ids = get().guestIds;
    if (!ids.length) return;
    await Promise.all(ids.map((id) => toggleSaveListing(id).catch(() => {})));
    set({ guestIds: [] });
    await AsyncStorage.removeItem(GUEST_WISHLIST_KEY).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['tenant-saved'] });
  },
}));
