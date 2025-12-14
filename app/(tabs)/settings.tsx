import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Image,
  TextInput,
} from 'react-native';
import { ChevronRight, CloudUpload, RefreshCw, Copy } from 'lucide-react-native';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useTranscripts } from '../../hooks/useTranscripts';
import * as Clipboard from 'expo-clipboard';

export default function SettingsScreen() {
  const {
    userId,
    cloudSync,
    defaultLanguage,
    transcriptionModel,
    updateSettings,
    clearCache,
    getFormattedStorage,
  } = useSettingsStore();

  const { syncAll } = useTranscripts();
  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleCopyUserId = async () => {
    await Clipboard.setStringAsync(userId);
    Alert.alert('Copied', 'User ID copied to clipboard');
  };

  const handleSync = async () => {
    if (!cloudSync) {
      Alert.alert('Cloud Sync Disabled', 'Please enable Cloud Sync first.');
      return;
    }
    setIsSyncing(true);
    try {
      await syncAll();
      Alert.alert('Success', 'Transcripts synced successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to sync transcripts');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'Are you sure you want to clear all cached data? This will not delete your transcripts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearCache();
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Settings List */}
      <View style={styles.section}>
        {/* Cloud Sync */}
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <CloudUpload size={24} color="#4f46e5" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Cloud Sync</Text>
              <Text style={styles.settingSubtitle}>
                Backup transcripts to cloud
              </Text>
            </View>
          </View>
          <Switch
            value={cloudSync}
            onValueChange={(value) => updateSettings({ cloudSync: value })}
            trackColor={{ false: '#374151', true: '#4f46e5' }}
            thumbColor="#ffffff"
          />
        </View>

        {cloudSync && (
          <>
            <View style={styles.divider} />
            <TouchableOpacity 
              style={styles.settingItem} 
              onPress={handleSync}
              disabled={isSyncing}
            >
              <View style={styles.settingLeft}>
                <RefreshCw size={24} color="#4f46e5" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Sync Now</Text>
                  <Text style={styles.settingSubtitle}>
                    {isSyncing ? 'Syncing...' : 'Backup transcripts to cloud'}
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color="#9ca3af" />
            </TouchableOpacity>
          </>
        )}

        <View style={styles.divider} />

        {/* Default Language */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => Alert.alert('Language', 'Language selection coming soon')}
        >
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Default Language</Text>
            </View>
          </View>
          <View style={styles.settingRight}>
            <Text style={styles.settingValue}>{defaultLanguage}</Text>
            <ChevronRight size={20} color="#9ca3af" />
          </View>
        </TouchableOpacity>

        <View style={styles.divider} />

        {/* Transcription Model */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => Alert.alert('Model', 'Model selection coming soon')}
        >
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Transcription Model</Text>
            </View>
          </View>
          <View style={styles.settingRight}>
            <Text style={styles.settingValue}>{transcriptionModel}</Text>
            <ChevronRight size={20} color="#9ca3af" />
          </View>
        </TouchableOpacity>

        <View style={styles.divider} />

        {/* Storage Used */}
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Storage Used</Text>
            </View>
          </View>
          <Text style={styles.settingValue}>{getFormattedStorage()}</Text>
        </View>
      </View>

      {/* Clear Cache Button */}
      <TouchableOpacity style={styles.clearButton} onPress={handleClearCache}>
        <Text style={styles.clearButtonText}>Clear Cache</Text>
      </TouchableOpacity>

      {/* App Info */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.settingItem} onPress={handleCopyUserId}>
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>User ID</Text>
              <Text style={styles.settingSubtitle} numberOfLines={1} ellipsizeMode="middle">
                {userId}
              </Text>
            </View>
          </View>
          <Copy size={20} color="#9ca3af" />
        </TouchableOpacity>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>App Version</Text>
            </View>
          </View>
          <Text style={styles.settingValue}>1.0.0</Text>
        </View>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => Alert.alert('Legal', 'Legal information coming soon')}
        >
          <View style={styles.settingLeft}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Legal & Privacy</Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>VoiceScribe</Text>
        <Text style={styles.footerSubtext}>Record • Transcribe • Summarize</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  content: {
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  section: {
    marginTop: 24,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#374151',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 16,
    color: '#9ca3af',
  },
  divider: {
    height: 1,
    backgroundColor: '#374151',
    marginLeft: 16,
  },
  clearButton: {
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9ca3af',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});
