# 🛠️ VoiceScribe Development Guide

## Project Overview

VoiceScribe is a professional voice recording and transcription mobile app built with React Native and Expo. This guide will help you understand the codebase and add new features.

## Architecture

### Tech Stack
- **Frontend:** React Native 0.79.1 + Expo SDK 53
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Language:** TypeScript 5.8.3
- **Navigation:** Expo Router (file-based)
- **State Management:** Zustand (global) + React Query (async)
- **Storage:** AsyncStorage (local) + MongoDB (cloud)
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **Icons:** Lucide React Native

### Key Design Patterns

#### 1. Custom Hooks Pattern
All business logic is encapsulated in custom hooks:
- `useAudioRecording` - Recording functionality
- `useSpeechToText` - Transcription API
- `useSummary` - Summary generation
- `useTranscripts` - CRUD operations

**Benefits:**
- Reusable logic
- Easy testing
- Separation of concerns

#### 2. Optimistic Updates
React Query provides optimistic updates for better UX:
```typescript
const mutation = useMutation({
  onSuccess: (data) => {
    queryClient.setQueryData(key, data);
  }
});
```

#### 3. Compound Components
Complex UI components are broken down:
- `AudioWaveform` - Visualization
- `RecordButton` - Interactive button
- `TranscriptCard` - List item

## Adding New Features

### Example: Add Audio Playback

1. **Create Hook** (`hooks/useAudioPlayback.ts`)
```typescript
import { Audio } from 'expo-av';

export function useAudioPlayback() {
  const [sound, setSound] = useState<Audio.Sound>();
  
  const playAudio = async (uri: string) => {
    const { sound } = await Audio.Sound.createAsync({ uri });
    setSound(sound);
    await sound.playAsync();
  };
  
  return { playAudio };
}
```

2. **Update UI** (in transcript detail screen)
```typescript
import { useAudioPlayback } from '../../hooks/useAudioPlayback';

// In component:
const { playAudio } = useAudioPlayback();

// Add play button
<TouchableOpacity onPress={() => playAudio(transcript.audioUri)}>
  <Play size={24} />
</TouchableOpacity>
```

3. **Update Types** (`types/transcript.ts`)
```typescript
export interface AudioPlaybackState {
  isPlaying: boolean;
  currentPosition: number;
  duration: number;
}
```

### Example: Add Search Functionality

1. **Update Hook** (`hooks/useTranscripts.ts`)
```typescript
const searchTranscripts = (query: string) => {
  return transcripts.filter(t => 
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.segments.some(s => s.text.toLowerCase().includes(query.toLowerCase()))
  );
};
```

2. **Add UI Component**
```typescript
<TextInput
  placeholder="Search transcripts..."
  onChangeText={setSearchQuery}
  value={searchQuery}
/>
```

### Example: Add Cloud Sync (Implemented)

The Cloud Sync feature is implemented using a custom backend service.

1. **Backend Service** (`backend/`)
   - Express server with MongoDB connection
   - Endpoints for syncing transcripts and uploading audio
   - User isolation via `x-user-id` header

2. **Frontend Service** (`services/cloudSync.ts`)
   - Handles API communication
   - Automatically detects host IP for development

3. **Integration** (`hooks/useTranscripts.ts`)
   - Automatically syncs on save/update if enabled
   - `syncAll` function for manual sync

## Backend Development

The backend is located in the `backend/` directory.

### Setup
1. `cd backend`
2. `npm install`
3. Configure `.env` with `MONGODB_URI`
4. `npm run dev`

### API Endpoints
- `POST /api/transcripts`: Sync transcripts (upsert)
- `GET /api/transcripts`: Fetch user's transcripts
- `POST /api/upload-audio`: Upload audio file

## Code Style Guide

### TypeScript Guidelines

1. **Always use interfaces for props**
```typescript
interface ComponentProps {
  title: string;
  onPress: () => void;
}
```

2. **Use strict typing**
```typescript
// Good
const [count, setCount] = useState<number>(0);

// Avoid
const [count, setCount] = useState(0);
```

3. **Prefer const over let**
```typescript
const items = []; // Immutable reference
```

### React Native Best Practices

1. **Use StyleSheet.create**
```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
```

2. **Optimize FlatList**
```typescript
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  getItemLayout={...} // For performance
  removeClippedSubviews // Memory optimization
/>
```

3. **Handle keyboard properly**
```typescript
<KeyboardAvoidingView behavior="padding">
  {/* Content */}
</KeyboardAvoidingView>
```

### Naming Conventions

- **Components:** PascalCase (`AudioWaveform`)
- **Hooks:** camelCase with 'use' prefix (`useAudioRecording`)
- **Constants:** UPPER_SNAKE_CASE (`STORAGE_KEYS`)
- **Files:** PascalCase for components, camelCase for utilities

## Testing

### Unit Tests (Future)
```typescript
// __tests__/useTranscripts.test.ts
import { renderHook } from '@testing-library/react-hooks';
import { useTranscripts } from '../hooks/useTranscripts';

test('should save transcript', async () => {
  const { result } = renderHook(() => useTranscripts());
  await result.current.saveTranscript(mockTranscript);
  expect(result.current.transcripts).toContain(mockTranscript);
});
```

### E2E Tests (Future)
```typescript
// e2e/recording.test.ts
describe('Recording Flow', () => {
  it('should record audio', async () => {
    await element(by.id('record-button')).tap();
    await waitFor(element(by.id('timer'))).toBeVisible();
    // ... assertions
  });
});
```

## Performance Optimization

### 1. Memoization
```typescript
const expensiveCalculation = useMemo(() => {
  return calculateSomething(data);
}, [data]);
```

### 2. Callback Optimization
```typescript
const handlePress = useCallback(() => {
  // Handler logic
}, [dependencies]);
```

### 3. List Virtualization
```typescript
<FlatList
  initialNumToRender={10}
  maxToRenderPerBatch={10}
  windowSize={5}
/>
```

### 4. Image Optimization
```typescript
<Image
  source={{ uri }}
  resizeMode="cover"
  fadeDuration={0}
/>
```

## API Integration

### Adding New API Service

1. **Create service file** (`services/newService.ts`)
```typescript
import Constants from 'expo-constants';

const API_KEY = Constants.expoConfig?.extra?.newApiKey;
const BASE_URL = 'https://api.example.com';

export class NewService {
  static async fetchData() {
    const response = await fetch(`${BASE_URL}/endpoint`, {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    return response.json();
  }
}
```

2. **Create hook** (`hooks/useNewService.ts`)
```typescript
export function useNewService() {
  return useQuery({
    queryKey: ['newService'],
    queryFn: NewService.fetchData,
  });
}
```

3. **Update env** (`.env.example`)
```
EXPO_PUBLIC_NEW_API_KEY=your_key
```

## Debugging

### React Native Debugger
```bash
# Open debugger
npx react-devtools
```

### Console Logging
```typescript
// Development only
if (__DEV__) {
  console.log('Debug info:', data);
}
```

### Network Inspector
```typescript
// Enable in metro.config.js
const config = {
  // ...
  server: {
    enhanceMiddleware: (middleware) => {
      return (req, res, next) => {
        console.log('Request:', req.url);
        middleware(req, res, next);
      };
    },
  },
};
```

## Deployment

### 1. Update Version
```json
// app.json
{
  "expo": {
    "version": "1.0.1"
  }
}
```

### 2. Build iOS
```bash
eas build --platform ios
```

### 3. Build Android
```bash
eas build --platform android
```

### 4. Submit to Stores
```bash
eas submit --platform ios
eas submit --platform android
```

## Common Issues & Solutions

### Issue: Microphone permission denied
**Solution:** Check `app.json` permissions and request at runtime

### Issue: AsyncStorage quota exceeded
**Solution:** Implement data cleanup strategy

### Issue: Slow transcription
**Solution:** 
- Compress audio before upload
- Use AssemblyAI's optimized settings
- Show progress indicators

### Issue: Memory leaks
**Solution:**
- Clean up subscriptions in useEffect
- Unload audio on component unmount
- Use React.memo for expensive components

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Query](https://tanstack.com/query/latest)
- [Zustand](https://github.com/pmndrs/zustand)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## Questions?

Open an issue on GitHub or contact the maintainers.

---

**Happy Coding! 💻**
