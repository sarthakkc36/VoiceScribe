import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Clock } from 'lucide-react-native';
import { Transcript } from '../types/transcript';

interface TranscriptCardProps {
  transcript: Transcript;
  onPress: () => void;
  onViewSummary: () => void;
}

/**
 * Transcript list item card component
 */
export function TranscriptCard({ transcript, onPress, onViewSummary }: TranscriptCardProps) {
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.7}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {transcript.title}
          </Text>
          <Clock size={20} color="#9ca3af" />
        </View>

        <View style={styles.metadata}>
          <Text style={styles.date}>{formatDate(transcript.createdAt)}</Text>
          <Text style={styles.duration}>Duration: {transcript.duration}</Text>
        </View>

        <TouchableOpacity
          onPress={onViewSummary}
          style={styles.summaryButton}
          activeOpacity={0.7}
        >
          <Text style={styles.summaryButtonText}>View Summary</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#252525',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  content: {
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    flex: 1,
    marginRight: 12,
  },
  metadata: {
    gap: 4,
  },
  date: {
    fontSize: 14,
    color: '#9ca3af',
  },
  duration: {
    fontSize: 14,
    color: '#9ca3af',
  },
  summaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  summaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
