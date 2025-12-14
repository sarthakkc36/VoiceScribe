import { useState, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

export interface AudioRecordingOptions {
  onAmplitudeUpdate?: (amplitude: number) => void;
  sampleRate?: number;
  bitRate?: number;
}

/**
 * Hook for audio recording with pause/resume support
 */
export function useAudioRecording(options: AudioRecordingOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [amplitudeData, setAmplitudeData] = useState<number[]>([]);
  
  const recordingRef = useRef<Audio.Recording | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const amplitudeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Request microphone permissions
  const requestPermissions = async (): Promise<boolean> => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Microphone permission not granted');
      }
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  };

  // Get current amplitude for waveform
  const getAmplitude = useCallback(async (): Promise<number> => {
    if (!recordingRef.current) return 0;
    
    try {
      const status = await recordingRef.current.getStatusAsync();
      if (status.isRecording && status.metering !== undefined) {
        // Normalize metering value (-160 to 0) to 0-1 range
        const normalized = Math.max(0, (status.metering + 160) / 160);
        return normalized;
      }
    } catch (error) {
      console.error('Error getting amplitude:', error);
    }
    
    return 0;
  }, []);

  // Start amplitude monitoring
  const startAmplitudeMonitoring = useCallback(() => {
    amplitudeIntervalRef.current = setInterval(async () => {
      const amplitude = await getAmplitude();
      
      setAmplitudeData((prev) => {
        const newData = [...prev, amplitude];
        // Keep last 30 amplitude values for waveform
        return newData.slice(-30);
      });
      
      options.onAmplitudeUpdate?.(amplitude);
    }, 100); // Update every 100ms
  }, [getAmplitude, options]);

  // Stop amplitude monitoring
  const stopAmplitudeMonitoring = useCallback(() => {
    if (amplitudeIntervalRef.current) {
      clearInterval(amplitudeIntervalRef.current);
      amplitudeIntervalRef.current = null;
    }
  }, []);

  // Start duration timer
  const startDurationTimer = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  // Stop duration timer
  const stopDurationTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Start recording
  const startRecording = useCallback(async (): Promise<void> => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        throw new Error('Microphone permission required');
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create recording with high quality settings
      const { recording } = await Audio.Recording.createAsync(
        {
          isMeteringEnabled: true,
          android: {
            extension: '.m4a',
            outputFormat: Audio.AndroidOutputFormat.MPEG_4,
            audioEncoder: Audio.AndroidAudioEncoder.AAC,
            sampleRate: options.sampleRate || 44100,
            numberOfChannels: 1,
            bitRate: options.bitRate || 128000,
          },
          ios: {
            extension: '.m4a',
            outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
            audioQuality: Audio.IOSAudioQuality.HIGH,
            sampleRate: options.sampleRate || 44100,
            numberOfChannels: 1,
            bitRate: options.bitRate || 128000,
            linearPCMBitDepth: 16,
            linearPCMIsBigEndian: false,
            linearPCMIsFloat: false,
          },
          web: {
            mimeType: 'audio/webm',
            bitsPerSecond: options.bitRate || 128000,
          },
        }
      );

      recordingRef.current = recording;
      setIsRecording(true);
      setIsPaused(false);
      setDuration(0);
      setAmplitudeData([]);

      startDurationTimer();
      startAmplitudeMonitoring();
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }, [options, startDurationTimer, startAmplitudeMonitoring]);

  // Pause recording
  const pauseRecording = useCallback(async (): Promise<void> => {
    if (!recordingRef.current || !isRecording || isPaused) return;

    try {
      await recordingRef.current.pauseAsync();
      setIsPaused(true);
      stopDurationTimer();
      stopAmplitudeMonitoring();
    } catch (error) {
      console.error('Failed to pause recording:', error);
      throw error;
    }
  }, [isRecording, isPaused, stopDurationTimer, stopAmplitudeMonitoring]);

  // Resume recording
  const resumeRecording = useCallback(async (): Promise<void> => {
    if (!recordingRef.current || !isRecording || !isPaused) return;

    try {
      await recordingRef.current.startAsync();
      setIsPaused(false);
      startDurationTimer();
      startAmplitudeMonitoring();
    } catch (error) {
      console.error('Failed to resume recording:', error);
      throw error;
    }
  }, [isRecording, isPaused, startDurationTimer, startAmplitudeMonitoring]);

  // Stop recording and return file URI
  const stopRecording = useCallback(async (): Promise<string | null> => {
    if (!recordingRef.current) return null;

    try {
      stopDurationTimer();
      stopAmplitudeMonitoring();

      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      
      recordingRef.current = null;
      setIsRecording(false);
      setIsPaused(false);

      return uri;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      throw error;
    }
  }, [stopDurationTimer, stopAmplitudeMonitoring]);

  // Format duration as HH:MM:SS
  const formatDuration = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return [hours, minutes, secs]
      .map(v => v.toString().padStart(2, '0'))
      .join(':');
  }, []);

  return {
    isRecording,
    isPaused,
    duration,
    amplitudeData,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    getAmplitude,
    formatDuration,
  };
}
