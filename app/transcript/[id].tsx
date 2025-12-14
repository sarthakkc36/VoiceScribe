import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Share2, Trash2, Download, FileText, Copy } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { useTranscripts } from '../../hooks/useTranscripts';

type TabType = 'transcript' | 'summary';

export default function TranscriptDetailScreen() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>((tab as TabType) || 'transcript');

  const { getTranscript, deleteTranscript } = useTranscripts();
  const transcript = getTranscript(id);

  if (!transcript) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Transcript not found</Text>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Transcript',
      'Are you sure you want to delete this transcript? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTranscript(id);
              router.back();
              Alert.alert('Success', 'Transcript deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete transcript');
            }
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    try {
      const text = formatTranscriptForExport();
      await Share.share({
        message: text,
        title: transcript.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const formatTranscriptForExport = (): string => {
    let text = `${transcript.title}\n`;
    text += `${new Date(transcript.createdAt).toLocaleString()}\n`;
    text += `Duration: ${transcript.duration}\n\n`;
    text += '--- TRANSCRIPT ---\n\n';

    transcript.segments.forEach((segment) => {
      text += `[${segment.timestamp}] ${segment.speaker}:\n${segment.text}\n\n`;
    });

    if (transcript.summary) {
      text += '\n--- SUMMARY ---\n\n';
      text += transcript.summary;
    }

    return text;
  };

  const handleCopyToClipboard = async () => {
    try {
      const text = formatTranscriptForExport();
      await Clipboard.setStringAsync(text);
      Alert.alert('Success', 'Copied to clipboard');
    } catch (error) {
      Alert.alert('Error', 'Failed to copy to clipboard');
    }
  };

  const handleExportTXT = async () => {
    try {
      const text = formatTranscriptForExport();
      const fileUri = `${FileSystem.documentDirectory}${transcript.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
      
      await FileSystem.writeAsStringAsync(fileUri, text);
      
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Success', 'File saved to documents');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export as TXT');
      console.error(error);
    }
  };

  const handleExportPDF = async () => {
    try {
      const text = formatTranscriptForExport();
      
      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                color: #333;
              }
              h1 {
                color: #4f46e5;
                border-bottom: 2px solid #4f46e5;
                padding-bottom: 10px;
              }
              .meta {
                color: #666;
                margin-bottom: 20px;
              }
              .segment {
                margin-bottom: 15px;
              }
              .timestamp {
                color: #666;
                font-size: 12px;
              }
              .speaker {
                font-weight: bold;
                color: #4f46e5;
              }
              .summary {
                background-color: #f0f0f0;
                padding: 15px;
                margin-top: 20px;
                border-left: 4px solid #fb923c;
              }
            </style>
          </head>
          <body>
            <h1>${transcript.title}</h1>
            <div class="meta">
              <p>Date: ${new Date(transcript.createdAt).toLocaleString()}</p>
              <p>Duration: ${transcript.duration}</p>
            </div>
            <h2>Transcript</h2>
            ${transcript.segments.map(segment => `
              <div class="segment">
                <div class="timestamp">${segment.timestamp}</div>
                <div><span class="speaker">${segment.speaker}:</span> ${segment.text}</div>
              </div>
            `).join('')}
            ${transcript.summary ? `
              <div class="summary">
                <h2>Summary</h2>
                <p>${transcript.summary.replace(/\n/g, '<br>')}</p>
              </div>
            ` : ''}
          </body>
        </html>
      `;

      // Generate PDF
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      
      // Share the PDF
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share Transcript PDF',
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert('Success', 'PDF generated successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export as PDF');
      console.error(error);
    }
  };

  const renderTranscript = () => (
    <ScrollView style={styles.contentContainer} contentContainerStyle={styles.scrollContent}>
      {transcript.segments.map((segment, index) => (
        <View key={index} style={styles.segmentContainer}>
          <Text style={styles.timestamp}>{segment.timestamp}</Text>
          <View style={styles.segmentContent}>
            <Text style={styles.speaker}>{segment.speaker}:</Text>
            <Text style={styles.segmentText}>{segment.text}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const parseMarkdownText = (text: string) => {
    // Split by newlines to handle headings on separate lines
    const lines = text.split('\n');
    const result: Array<{ content: Array<{ text: string; bold: boolean }>; isHeading: boolean }> = [];

    lines.forEach((line) => {
      // Check if line starts with ###
      const headingMatch = line.match(/^###\s+(.+)$/);
      
      if (headingMatch) {
        // It's a heading
        result.push({
          content: [{ text: headingMatch[1], bold: false }],
          isHeading: true,
        });
      } else if (line.trim().length > 0) {
        // Parse bold text in regular lines
        const parts: Array<{ text: string; bold: boolean }> = [];
        const boldRegex = /\*\*(.+?)\*\*/g;
        let lastIndex = 0;
        let match;

        while ((match = boldRegex.exec(line)) !== null) {
          // Add text before the bold section
          if (match.index > lastIndex) {
            const beforeText = line.substring(lastIndex, match.index);
            if (beforeText.length > 0) {
              parts.push({ text: beforeText, bold: false });
            }
          }
          // Add bold text (without the asterisks)
          parts.push({ text: match[1], bold: true });
          lastIndex = boldRegex.lastIndex;
        }

        // Add remaining text after last match
        if (lastIndex < line.length) {
          const remainingText = line.substring(lastIndex);
          if (remainingText.length > 0) {
            parts.push({ text: remainingText, bold: false });
          }
        }

        // If no bold patterns found, add entire line
        if (parts.length === 0) {
          parts.push({ text: line, bold: false });
        }

        result.push({ content: parts, isHeading: false });
      }
    });

    return result;
  };

  const renderSummary = () => (
    <ScrollView style={styles.contentContainer} contentContainerStyle={styles.scrollContent}>
      {transcript.summary ? (
        <View>
          {parseMarkdownText(transcript.summary).map((line, lineIndex) => (
            <Text 
              key={lineIndex} 
              style={line.isHeading ? styles.headingText : styles.summaryText}
            >
              {line.content.map((part, partIndex) => (
                <Text key={partIndex} style={part.bold ? styles.boldText : undefined}>
                  {part.text}
                </Text>
              ))}
            </Text>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No summary available</Text>
        </View>
      )}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <ArrowLeft size={24} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {transcript.title}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Share2 size={22} color="#ffffff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
            <Trash2 size={22} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Info Bar */}
      <View style={styles.infoBar}>
        <Text style={styles.infoText}>{transcript.title}</Text>
        <Text style={styles.infoDate}>
          {new Date(transcript.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'transcript' && styles.activeTab]}
          onPress={() => setActiveTab('transcript')}
        >
          <Text style={[styles.tabText, activeTab === 'transcript' && styles.activeTabText]}>
            Transcript
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'summary' && styles.activeTab]}
          onPress={() => setActiveTab('summary')}
        >
          <Text style={[styles.tabText, activeTab === 'summary' && styles.activeTabText]}>
            Summary
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'transcript' ? renderTranscript() : renderSummary()}

      {/* Footer Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={handleExportPDF}>
          <Download size={20} color="#ffffff" />
          <Text style={styles.footerButtonText}>Export as PDF</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerButton} onPress={handleExportTXT}>
          <FileText size={20} color="#ffffff" />
          <Text style={styles.footerButtonText}>Export as TXT</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.copyButton} onPress={handleCopyToClipboard}>
          <Copy size={20} color="#ffffff" />
          <Text style={styles.copyButtonText}>Copy to Clipboard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  headerButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  infoBar: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  infoText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  infoDate: {
    fontSize: 14,
    color: '#9ca3af',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#4f46e5',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
  },
  activeTabText: {
    color: '#4f46e5',
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  segmentContainer: {
    marginBottom: 24,
  },
  timestamp: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#6b7280',
    marginBottom: 8,
  },
  segmentContent: {
    gap: 4,
  },
  speaker: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4f46e5',
  },
  segmentText: {
    fontSize: 16,
    color: '#e5e7eb',
    lineHeight: 24,
  },
  summaryText: {
    fontSize: 16,
    color: '#e5e7eb',
    lineHeight: 28,
  },
  headingText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 16,
    marginBottom: 8,
  },
  boldText: {
    fontWeight: '700',
    color: '#ffffff',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9ca3af',
  },
  footer: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#374151',
    gap: 8,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#252525',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#374151',
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#4f46e5',
    borderRadius: 8,
  },
  copyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a0a0a',
  },
  errorText: {
    fontSize: 18,
    color: '#9ca3af',
  },
});
