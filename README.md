# VoiceScribe

**Record • Transcribe • Summarize**

A mobile voice recording app with AI transcription and speaker diarization.

## Features

- 🎙️ High-quality audio recording with pause/resume
- 📊 Real-time waveform visualization
- 🤖 AI transcription with speaker detection (AssemblyAI)
- 📝 Smart summaries powered by ChatGPT
- 💾 Local storage on device
- ☁️ Cloud Sync with MongoDB (Multi-device support)
- 📤 Export as PDF, TXT, or copy to clipboard

## Tech Stack

- **Frontend:** React Native 0.76.5 + Expo SDK 52
- **Backend:** Node.js + Express + MongoDB
- **Language:** TypeScript 5.8.3
- **State:** TanStack React Query + Zustand
- **Styling:** NativeWind
- **AI:** AssemblyAI + OpenRouter

## Quick Start

### 1. Frontend Setup

```bash
npm install
```

Create `.env` file:
```env
EXPO_PUBLIC_ASSEMBLYAI_API_KEY=your_key
EXPO_PUBLIC_OPENROUTER_API_KEY=your_key
```

### 2. Backend Setup (Optional for Cloud Sync)

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

Start the server:
```bash
npm run dev
```

### 3. Run App

```bash
npm start
```

Then press:
- `i` for iOS simulator
- `a` for Android emulator
- Scan QR with Expo Go app

## Project Structure

```
app/         # Screens and routing
components/  # UI components
hooks/       # Custom hooks
store/       # State management
types/       # TypeScript types
utils/       # Helper functions
```

## Troubleshooting

**Microphone permission**: Enable in device settings  
**Transcription fails**: Check API keys and internet  
**App won't start**: Run `npm start -- --clear`

---

Made with React Native and Expo
