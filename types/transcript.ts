export interface TranscriptSegment {
  timestamp: string;
  speaker: string;
  text: string;
  startTime: number;
  endTime: number;
}

export interface Transcript {
  id: string;
  title: string;
  date: string;
  duration: string;
  durationSeconds: number;
  audioUri: string;
  remoteAudioUrl?: string;
  segments: TranscriptSegment[];
  summary?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AudioRecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  amplitude: number[];
}

export interface Settings {
  userId: string;
  cloudSync: boolean;
  defaultLanguage: string;
  transcriptionModel: string;
  storageUsed: number;
}

export interface AssemblyAIUploadResponse {
  upload_url: string;
}

export interface AssemblyAITranscriptResponse {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'error';
  text?: string;
  words?: Array<{
    text: string;
    start: number;
    end: number;
    confidence: number;
    speaker?: string;
  }>;
  utterances?: Array<{
    text: string;
    start: number;
    end: number;
    speaker: string;
    confidence: number;
  }>;
  error?: string;
}

export interface OpenRouterRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  temperature?: number;
  max_tokens?: number;
}

export interface OpenRouterResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
}
