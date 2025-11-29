import express from 'express';
import { uploadRecording, uploadMiddleware } from '../controllers/recordingController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/upload', protect, uploadMiddleware, uploadRecording);

export default router;
