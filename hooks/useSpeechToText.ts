import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { TranscriptSegment, AssemblyAIUploadResponse, AssemblyAITranscriptResponse } from '../types/transcript';

const ASSEMBLYAI_API_KEY = Constants.expoConfig?.extra?.assemblyAiApiKey || process.env.EXPO_PUBLIC_ASSEMBLYAI_API_KEY || '';
const ASSEMBLYAI_BASE_URL = 'https://api.assemblyai.com/v2';

/**
 * Hook for speech-to-text transcription using AssemblyAI
 */
export function useSpeechToText() {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>('');

  // Upload audio file to AssemblyAI
  const uploadAudio = async (audioUri: string): Promise<string> => {
    try {
      // Read audio file
      const response = await fetch(audioUri);
      const audioBlob = await response.blob();

      // Upload to AssemblyAI
      const uploadResponse = await fetch(`${ASSEMBLYAI_BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          'authorization': ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/octet-stream',
        },
        body: audioBlob,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      const data: AssemblyAIUploadResponse = await uploadResponse.json();
      return data.upload_url;
    } catch (error) {
      console.error('Error uploading audio:', error);
      throw error;
    }
  };

  // Request transcription with speaker diarization
  const requestTranscription = async (audioUrl: string, language: string = 'en'): Promise<string> => {
    try {
      const response = await fetch(`${ASSEMBLYAI_BASE_URL}/transcript`, {
        method: 'POST',
        headers: {
          'authorization': ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audio_url: audioUrl,
          speaker_labels: true,
          language_code: language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Transcription request failed: ${response.statusText}`);
      }

      const data: AssemblyAITranscriptResponse = await response.json();
      return data.id;
    } catch (error) {
      console.error('Error requesting transcription:', error);
      throw error;
    }
  };

  // Poll for transcription completion
  const pollTranscription = async (transcriptId: string): Promise<AssemblyAITranscriptResponse> => {
    const maxAttempts = 100; // 5 minutes max (100 * 3s)
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${ASSEMBLYAI_BASE_URL}/transcript/${transcriptId}`, {
          headers: {
            'authorization': ASSEMBLYAI_API_KEY,
          },
        });

        if (!response.ok) {
          throw new Error(`Polling failed: ${response.statusText}`);
        }

        const data: AssemblyAITranscriptResponse = await response.json();

        setStatus(data.status);
        setProgress(Math.min((attempts / maxAttempts) * 100, 95));

        if (data.status === 'completed') {
          setProgress(100);
          return data;
        }

        if (data.status === 'error') {
          throw new Error(`Transcription failed: ${data.error}`);
        }

        // Wait 3 seconds before next poll
        await new Promise(resolve => setTimeout(resolve, 3000));
        attempts++;
      } catch (error) {
        console.error('Error polling transcription:', error);
        throw error;
      }
    }

    throw new Error('Transcription timeout');
  };

  // Parse speaker-labeled segments
  const parseSegments = (data: AssemblyAITranscriptResponse): TranscriptSegment[] => {
    if (!data.utterances || data.utterances.length === 0) {
      // Fallback to word-level if no utterances
      return data.words?.map((word, index) => ({
        timestamp: formatTimestamp(word.start),
        speaker: word.speaker || 'Speaker A',
        text: word.text,
        startTime: word.start,
        endTime: word.end,
      })) || [];
    }

    return data.utterances.map((utterance, index) => ({
      timestamp: formatTimestamp(utterance.start),
      speaker: utterance.speaker || `Speaker ${String.fromCharCode(65 + index)}`,
      text: utterance.text,
      startTime: utterance.start,
      endTime: utterance.end,
    }));
  };

  // Format timestamp from milliseconds to MM:SS:MS
  const formatTimestamp = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor((milliseconds % 1000) / 10);
    
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(ms).padStart(2, '0')}`;
  };

  // Main transcription mutation
  const transcribeMutation = useMutation({
    mutationFn: async ({ audioUri, language = 'en' }: { audioUri: string; language?: string }) => {
      setProgress(0);
      setStatus('uploading');

      // Step 1: Upload audio
      const uploadUrl = await uploadAudio(audioUri);
      setProgress(10);

      // Step 2: Request transcription
      setStatus('processing');
      const transcriptId = await requestTranscription(uploadUrl, language);
      setProgress(20);

      // Step 3: Poll for completion
      setStatus('transcribing');
      const result = await pollTranscription(transcriptId);

      // Step 4: Parse segments
      setStatus('completed');
      const segments = parseSegments(result);

      return {
        segments,
        fullText: result.text || '',
      };
    },
  });

  return {
    transcribe: transcribeMutation.mutateAsync,
    isTranscribing: transcribeMutation.isPending,
    error: transcribeMutation.error,
    progress,
    status,
    reset: () => {
      setProgress(0);
      setStatus('');
      transcribeMutation.reset();
    },
  };
}
