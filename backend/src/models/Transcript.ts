import mongoose from 'mongoose';

const transcriptSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  id: { type: String, required: true },
  title: { type: String, required: true },
  date: { type: String, required: true },
  duration: { type: String, required: true },
  durationSeconds: { type: Number, required: true },
  audioUri: { type: String, required: true }, // URL to the audio file
  segments: [{
    timestamp: String,
    speaker: String,
    text: String,
    startTime: Number,
    endTime: Number
  }],
  summary: String,
  createdAt: Number,
  updatedAt: Number
}, { timestamps: true });

// Compound index to ensure id is unique per user
transcriptSchema.index({ userId: 1, id: 1 }, { unique: true });

export const TranscriptModel = mongoose.model('Transcript', transcriptSchema);
