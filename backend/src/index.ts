import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import syncRoutes from './routes/sync';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/voicescribe';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increase limit for large transcripts
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api', syncRoutes);

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    if (MONGODB_URI.includes('localhost')) {
      console.log('⚠️  Using local MongoDB. To use Cloud, update MONGODB_URI in backend/.env');
    }
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });
