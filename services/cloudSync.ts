import { Transcript } from '../types/transcript';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { useSettingsStore } from '../store/useSettingsStore';

const getBaseUrl = () => {
  // If we are in development, we can get the IP of the machine running Expo
  const debuggerHost = Constants.expoConfig?.hostUri;
  
  if (debuggerHost) {
    // debuggerHost is formatted as "ip:port" (e.g., "192.168.1.17:8081")
    const ip = debuggerHost.split(':')[0];
    return `http://${ip}:3000/api`;
  }

  // Fallback for Android Emulator if hostUri is not available
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api';
  }

  // Fallback for iOS Simulator or localhost
  return 'http://localhost:3000/api';
};

const API_URL = getBaseUrl(); 

export class CloudSyncService {
  static async syncTranscripts(transcripts: Transcript[]) {
    try {
      const { userId } = useSettingsStore.getState();
      const response = await fetch(`${API_URL}/transcripts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ transcripts }),
      });

      if (!response.ok) {
        throw new Error('Failed to sync transcripts');
      }

      return await response.json();
    } catch (error) {
      console.error('Sync error:', error);
      throw error;
    }
  }

  static async uploadAudio(uri: string): Promise<string> {
    try {
      const { userId } = useSettingsStore.getState();
      const formData = new FormData();
      
      const filename = uri.split('/').pop() || 'recording.m4a';
      const type = 'audio/m4a'; // Adjust based on actual recording type

      // @ts-ignore - React Native FormData expects this structure
      formData.append('audio', {
        uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
        name: filename,
        type,
      });

      const response = await fetch(`${API_URL}/upload-audio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-user-id': userId,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload audio');
      }

      const data = await response.json();
      return data.audioUrl;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  static async fetchTranscripts(): Promise<Transcript[]> {
    try {
      const { userId } = useSettingsStore.getState();
      const response = await fetch(`${API_URL}/transcripts`, {
        headers: {
          'x-user-id': userId,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch transcripts');
      }
      return await response.json();
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  }
}
