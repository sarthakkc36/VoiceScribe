import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  TRANSCRIPTS: '@talknote_transcripts',
  SETTINGS: '@talknote_settings',
} as const;

/**
 * Save data to AsyncStorage
 */
export async function saveData<T>(key: string, data: T): Promise<void> {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.error(`Error saving data for key ${key}:`, error);
    throw new Error(`Failed to save data: ${error}`);
  }
}

/**
 * Load data from AsyncStorage
 */
export async function loadData<T>(key: string): Promise<T | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error loading data for key ${key}:`, error);
    return null;
  }
}

/**
 * Remove data from AsyncStorage
 */
export async function removeData(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing data for key ${key}:`, error);
    throw new Error(`Failed to remove data: ${error}`);
  }
}

/**
 * Clear all data from AsyncStorage
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Error clearing all data:', error);
    throw new Error(`Failed to clear data: ${error}`);
  }
}

/**
 * Get multiple items from AsyncStorage
 */
export async function getMultipleData(keys: string[]): Promise<Record<string, any>> {
  try {
    const pairs = await AsyncStorage.multiGet(keys);
    const result: Record<string, any> = {};
    
    pairs.forEach(([key, value]) => {
      if (value) {
        try {
          result[key] = JSON.parse(value);
        } catch {
          result[key] = value;
        }
      }
    });
    
    return result;
  } catch (error) {
    console.error('Error getting multiple data:', error);
    return {};
  }
}

/**
 * Calculate storage size for a given key
 */
export async function getStorageSize(key: string): Promise<number> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (!jsonValue) return 0;
    
    // Calculate size in bytes
    return new Blob([jsonValue]).size;
  } catch (error) {
    console.error(`Error calculating storage size for key ${key}:`, error);
    return 0;
  }
}

/**
 * Get total storage used by the app
 */
export async function getTotalStorageSize(): Promise<number> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    let totalSize = 0;
    
    for (const key of keys) {
      totalSize += await getStorageSize(key);
    }
    
    return totalSize;
  } catch (error) {
    console.error('Error calculating total storage size:', error);
    return 0;
  }
}

/**
 * Format bytes to human-readable format
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
