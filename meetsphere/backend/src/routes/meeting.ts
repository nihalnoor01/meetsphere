import express from 'express';
import { createMeeting, getMeeting, joinMeeting } from '../controllers/meetingController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/create', protect, createMeeting);
router.get('/:roomId', protect, getMeeting);
router.post('/join/:roomId', protect, joinMeeting);

export default router;
