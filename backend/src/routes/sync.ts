import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { TranscriptModel } from '../models/Transcript';

const router = express.Router();

// Configure storage for audio files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

// Sync Transcript Data
router.post('/transcripts', async (req, res) => {
  try {
    const { transcripts } = req.body;
    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }
    
    // Bulk write to update or insert
    const operations = transcripts.map((t: any) => ({
      updateOne: {
        filter: { id: t.id, userId },
        update: { $set: { ...t, userId } },
        upsert: true
      }
    }));

    if (operations.length > 0) {
      await TranscriptModel.bulkWrite(operations);
    }

    res.json({ success: true, message: 'Transcripts synced' });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Failed to sync transcripts' });
  }
});

// Upload Audio
router.post('/upload-audio', upload.single('audio'), async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // Return the URL to access the file
    // In production, this would be an S3 URL or similar
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, audioUrl: fileUrl });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload audio' });
  }
});

// Get all transcripts
router.get('/transcripts', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    const transcripts = await TranscriptModel.find({ userId }).sort({ createdAt: -1 });
    res.json(transcripts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transcripts' });
  }
});

export default router;
