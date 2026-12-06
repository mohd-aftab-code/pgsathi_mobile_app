import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'owner_selected_listing_id';

interface OwnerStoreState {
  selectedListingId: number | undefined;
  hydrated: boolean;
  setSelectedListingId: (id?: number) => Promise<void>;
  hydrateSelectedListing: () => Promise<void>;
  clearSelectedListing: () => Promise<void>;
}

export const useOwnerStore = create<OwnerStoreState>((set) => ({
  selectedListingId: undefined,
  hydrated: false,

  setSelectedListingId: async (id?: number) => {
    set({ selectedListingId: id });
    try {
      if (id !== undefined) {
        await AsyncStorage.setItem(STORAGE_KEY, String(id));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEY);
      }
    } catch {}
  },

  hydrateSelectedListing: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = saved ? parseInt(saved, 10) : undefined;
      set({
        selectedListingId: parsed && !Number.isNaN(parsed) ? parsed : undefined,
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  clearSelectedListing: async () => {
    set({ selectedListingId: undefined });
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {}
  },
}));
