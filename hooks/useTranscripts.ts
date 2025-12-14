import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Transcript } from '../types/transcript';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';
import { useSettingsStore } from '../store/useSettingsStore';
import { CloudSyncService } from '../services/cloudSync';

const TRANSCRIPTS_QUERY_KEY = ['transcripts'];

/**
 * Hook for managing transcripts with AsyncStorage and React Query
 */
export function useTranscripts() {
  const queryClient = useQueryClient();
  const calculateStorage = useSettingsStore((state) => state.calculateStorage);

  // Fetch all transcripts
  const { data: transcripts = [], isLoading, error, refetch } = useQuery<Transcript[]>({
    queryKey: TRANSCRIPTS_QUERY_KEY,
    queryFn: async () => {
      const data = await loadData<Transcript[]>(STORAGE_KEYS.TRANSCRIPTS);
      return data || [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Save transcript mutation
  const saveTranscriptMutation = useMutation({
    mutationFn: async (transcript: Transcript) => {
      const { cloudSync } = useSettingsStore.getState();
      let transcriptToSave = { ...transcript };

      if (cloudSync) {
        try {
          if (!transcriptToSave.remoteAudioUrl && transcriptToSave.audioUri) {
             const remoteUrl = await CloudSyncService.uploadAudio(transcriptToSave.audioUri);
             transcriptToSave.remoteAudioUrl = remoteUrl;
          }
          await CloudSyncService.syncTranscripts([transcriptToSave]);
        } catch (error) {
          console.error('Cloud sync failed:', error);
        }
      }

      const existing = await loadData<Transcript[]>(STORAGE_KEYS.TRANSCRIPTS) || [];
      const updated = [transcriptToSave, ...existing];
      await saveData(STORAGE_KEYS.TRANSCRIPTS, updated);
      return updated;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(TRANSCRIPTS_QUERY_KEY, data);
      await calculateStorage();
    },
  });

  // Update transcript mutation
  const updateTranscriptMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Transcript> }) => {
      const existing = await loadData<Transcript[]>(STORAGE_KEYS.TRANSCRIPTS) || [];
      
      // Find the transcript to update to get full object for sync
      const currentTranscript = existing.find(t => t.id === id);
      
      const updated = existing.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
      );
      
      await saveData(STORAGE_KEYS.TRANSCRIPTS, updated);

      const { cloudSync } = useSettingsStore.getState();
      if (cloudSync && currentTranscript) {
        try {
          const updatedTranscript = updated.find(t => t.id === id);
          if (updatedTranscript) {
             await CloudSyncService.syncTranscripts([updatedTranscript]);
          }
        } catch (error) {
          console.error('Cloud sync failed:', error);
        }
      }

      return updated;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(TRANSCRIPTS_QUERY_KEY, data);
      await calculateStorage();
    },
  });

  // Delete transcript mutation
  const deleteTranscriptMutation = useMutation({
    mutationFn: async (id: string) => {
      const existing = await loadData<Transcript[]>(STORAGE_KEYS.TRANSCRIPTS) || [];
      const updated = existing.filter((t) => t.id !== id);
      await saveData(STORAGE_KEYS.TRANSCRIPTS, updated);
      return updated;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(TRANSCRIPTS_QUERY_KEY, data);
      await calculateStorage();
    },
  });

  // Get single transcript by ID
  const getTranscript = (id: string): Transcript | undefined => {
    return transcripts.find((t) => t.id === id);
  };

  // Get sorted transcripts (newest first)
  const sortedTranscripts = [...transcripts].sort((a, b) => b.createdAt - a.createdAt);

  const syncAll = async () => {
    try {
      const { cloudSync } = useSettingsStore.getState();
      if (!cloudSync) return;
      
      // Upload audios that haven't been uploaded
      const updatedTranscripts = await Promise.all(transcripts.map(async (t) => {
        if (t.audioUri && !t.remoteAudioUrl) {
          try {
            const remoteUrl = await CloudSyncService.uploadAudio(t.audioUri);
            return { ...t, remoteAudioUrl: remoteUrl };
          } catch (e) {
            console.error(`Failed to upload audio for ${t.id}`, e);
            return t;
          }
        }
        return t;
      }));

      // Save updated remote URLs locally
      await saveData(STORAGE_KEYS.TRANSCRIPTS, updatedTranscripts);
      queryClient.setQueryData(TRANSCRIPTS_QUERY_KEY, updatedTranscripts);

      // Sync all to cloud
      await CloudSyncService.syncTranscripts(updatedTranscripts);
    } catch (error) {
      console.error('Sync all failed:', error);
      throw error;
    }
  };

  return {
    transcripts: sortedTranscripts,
    isLoading,
    error,
    refetch,
    saveTranscript: saveTranscriptMutation.mutateAsync,
    updateTranscript: updateTranscriptMutation.mutateAsync,
    deleteTranscript: deleteTranscriptMutation.mutateAsync,
    getTranscript,
    syncAll,
    isSaving: saveTranscriptMutation.isPending,
    isUpdating: updateTranscriptMutation.isPending,
    isDeleting: deleteTranscriptMutation.isPending,
  };
}
