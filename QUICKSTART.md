# Quick Start Guide

Get VoiceScribe running in 5 minutes!

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Keys

Create `.env` file in root:
```env
EXPO_PUBLIC_ASSEMBLYAI_API_KEY=your_key
EXPO_PUBLIC_OPENROUTER_API_KEY=your_key
```

### 3. Setup Backend (Optional)

For Cloud Sync features:
1. `cd backend`
2. `npm install`
3. Create `.env` with `MONGODB_URI`
4. `npm run dev`

### 4. Start the App
```bash
# In root directory
npm start
```

### 5. Run on Device
- Press `i` for iOS
- Press `a` for Android
- Scan QR with Expo Go app

## Usage

1. **Record**: Tap microphone button
2. **Pause/Resume**: Use top controls
3. **Stop**: Tap "End & Generate Summary"
4. **View**: Check "Recent Transcripts"

## Features

- ⏺️ Record with pause/resume
- 📊 Real-time waveform
- 🎤 Speaker detection
- 🤖 AI summaries
- 📤 Export options

## Troubleshooting

**Mic permission denied**: Enable in device settings  
**Transcription fails**: Check API keys and internet  
**App issues**: Run `npm start -- --clear`

---

Ready to record! 🎙️
