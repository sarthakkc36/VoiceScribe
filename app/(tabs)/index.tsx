import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowDown, Pause, Square } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RecordButton } from '../../components/RecordButton';
import { AudioWaveform } from '../../components/AudioWaveform';
import { TranscriptCard } from '../../components/TranscriptCard';
import { useAudioRecording } from '../../hooks/useAudioRecording';
import { useTranscripts } from '../../hooks/useTranscripts';
import { useSpeechToText } from '../../hooks/useSpeechToText';
import { useSummary } from '../../hooks/useSummary';
import { Transcript } from '../../types/transcript';

export default function HomeScreen() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  const {
    isRecording,
    isPaused,
    duration,
    amplitudeData,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    formatDuration,
  } = useAudioRecording();

  const { transcripts, saveTranscript, refetch } = useTranscripts();
  const { transcribe, status: transcribeStatus, progress } = useSpeechToText();
  const { generateSummary } = useSummary();

  const handleRecordPress = async () => {
    try {
      if (isRecording) {
        if (isPaused) {
          await resumeRecording();
        } else {
          await pauseRecording();
        }
      } else {
        await startRecording();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle recording. Please try again.');
      console.error(error);
    }
  };

  const handleStopRecording = async () => {
    try {
      setIsProcessing(true);
      setProcessingStatus('Stopping recording...');

      const audioUri = await stopRecording();
      if (!audioUri) {
        throw new Error('No audio file created');
      }

      setProcessingStatus('Transcribing audio...');
      const { segments, fullText } = await transcribe({ audioUri });

      setProcessingStatus('Generating summary...');
      const summary = await generateSummary(fullText);

      // Create transcript object
      const transcript: Transcript = {
        id: Date.now().toString(),
        title: `Recording ${new Date().toLocaleDateString()}`,
        date: new Date().toISOString(),
        duration: formatDuration(duration),
        durationSeconds: duration,
        audioUri,
        segments,
        summary,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await saveTranscript(transcript);
      
      Alert.alert('Success', 'Recording saved successfully!');
      await refetch();
    } catch (error) {
      Alert.alert('Error', 'Failed to process recording. Please try again.');
      console.error(error);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const renderRecordingState = () => {
    if (isRecording) {
      return (
        <View style={styles.recordingContainer}>
          <View style={styles.recordingHeader}>
            <View style={styles.recordingIndicator}>
              <View style={styles.redDot} />
              <Text style={styles.recordingText}>Recording...</Text>
            </View>
            <View style={styles.recordingControls}>
              <TouchableOpacity onPress={handleRecordPress} style={styles.controlButton}>
                <Pause size={24} color="#ffffff" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleStopRecording} style={styles.controlButton}>
                <Square size={24} color="#ffffff" fill="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.timer}>{formatDuration(duration)}</Text>

          <View style={styles.waveformContainer}>
            <AudioWaveform
              amplitude={amplitudeData}
              isRecording={isRecording && !isPaused}
              width={300}
              height={120}
            />
          </View>

          {isPaused && (
            <Text style={styles.pausedText}>Paused - Tap to resume</Text>
          )}

          <TouchableOpacity style={styles.endButton} onPress={handleStopRecording}>
            <Text style={styles.endButtonText}>End & Generate Summary</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.idleContainer}>
        <LinearGradient
          colors={['#1a1a1a', '#0a0a0a']}
          style={styles.gradient}
        >
          <View style={styles.micContainer}>
            <RecordButton isRecording={false} onPress={handleRecordPress} size={100} />
            <ArrowDown size={32} color="#9ca3af" style={styles.arrowIcon} />
          </View>
          <Text style={styles.tapText}>Tap to start recording</Text>
          
          <View style={styles.audioBars}>
            {[20, 40, 60, 40, 20, 50, 30].map((height, i) => (
              <View key={i} style={[styles.bar, { height }]} />
            ))}
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderTranscriptItem = ({ item }: { item: Transcript }) => (
    <TranscriptCard
      transcript={item}
      onPress={() => router.push(`/transcript/${item.id}`)}
      onViewSummary={() => router.push(`/transcript/${item.id}?tab=summary`)}
    />
  );

  if (isProcessing) {
    return (
      <View style={styles.processingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.processingText}>{processingStatus}</Text>
        {progress > 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderRecordingState()}

      <View style={styles.transcriptsSection}>
        <Text style={styles.sectionTitle}>Recent Transcripts</Text>
        {transcripts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No recordings yet</Text>
            <Text style={styles.emptyStateSubtext}>Tap the microphone to start recording</Text>
          </View>
        ) : (
          <FlatList
            data={transcripts.slice(0, 5)}
            renderItem={renderTranscriptItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  idleContainer: {
    height: 400,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  micContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  arrowIcon: {
    marginTop: 16,
  },
  tapText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
    marginTop: 16,
  },
  audioBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 32,
  },
  bar: {
    width: 3,
    backgroundColor: '#6b7280',
    borderRadius: 1.5,
  },
  recordingContainer: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  redDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  recordingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  recordingControls: {
    flexDirection: 'row',
    gap: 16,
  },
  controlButton: {
    padding: 8,
  },
  timer: {
    fontSize: 48,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 32,
    fontVariant: ['tabular-nums'],
  },
  waveformContainer: {
    marginVertical: 24,
  },
  pausedText: {
    fontSize: 16,
    color: '#fb923c',
    fontWeight: '600',
    marginTop: 16,
  },
  endButton: {
    backgroundColor: '#fb923c',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 26,
    marginTop: 32,
    width: '100%',
    alignItems: 'center',
  },
  endButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  transcriptsSection: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
  processingContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginTop: 24,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    height: 4,
    backgroundColor: '#374151',
    borderRadius: 2,
    marginTop: 24,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4f46e5',
  },
});
