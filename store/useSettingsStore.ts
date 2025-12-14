import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings } from '../types/transcript';
import { getTotalStorageSize, formatBytes } from '../utils/storage';

interface SettingsStore extends Settings {
  updateSettings: (settings: Partial<Settings>) => void;
  clearCache: () => Promise<void>;
  calculateStorage: () => Promise<void>;
  getFormattedStorage: () => string;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      // Default settings
      userId: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      cloudSync: false,
      defaultLanguage: 'English',
      transcriptionModel: 'Standard AI Model',
      storageUsed: 0,

      // Update settings
      updateSettings: (settings: Partial<Settings>) => {
        set((state) => ({ ...state, ...settings }));
      },

      // Clear cache (remove all stored data)
      clearCache: async () => {
        try {
          // Keep settings but clear other data
          const keys = await AsyncStorage.getAllKeys();
          const keysToRemove = keys.filter(key => !key.includes('settings'));
          
          if (keysToRemove.length > 0) {
            await AsyncStorage.multiRemove(keysToRemove);
          }
          
          // Recalculate storage
          await get().calculateStorage();
        } catch (error) {
          console.error('Error clearing cache:', error);
          throw error;
        }
      },

      // Calculate and update storage used
      calculateStorage: async () => {
        try {
          const totalBytes = await getTotalStorageSize();
          set({ storageUsed: totalBytes });
        } catch (error) {
          console.error('Error calculating storage:', error);
        }
      },

      // Get formatted storage string
      getFormattedStorage: () => {
        const bytes = get().storageUsed;
        return formatBytes(bytes);
      },
    }),
    {
      name: 'voicescribe-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
