import { Request, Response } from 'express';
import Meeting from '../models/Meeting';
import { v4 as uuidv4 } from 'uuid';
import { IUser } from '../models/User';

interface AuthRequest extends Request {
    user?: IUser;
}

export const createMeeting = async (req: AuthRequest, res: Response) => {
    if (!req.user) {
        res.status(401).json({ message: 'Not authorized' });
        return;
    }

    const roomId = uuidv4();

    const meeting = await Meeting.create({
        roomId,
        host: req.user._id,
        participants: [req.user._id]
    });

    res.status(201).json(meeting);
};

export const getMeeting = async (req: Request, res: Response) => {
    const { roomId } = req.params;

    const meeting = await Meeting.findOne({ roomId })
        .populate('host', 'name avatarUrl')
        .populate('participants', 'name avatarUrl');

    if (meeting) {
        res.json(meeting);
    } else {
        res.status(404).json({ message: 'Meeting not found' });
    }
};

export const joinMeeting = async (req: AuthRequest, res: Response) => {
    const { roomId } = req.params;

    if (!req.user) {
        res.status(401).json({ message: 'Not authorized' });
        return;
    }

    const meeting = await Meeting.findOne({ roomId });

    if (meeting) {
        // Use any cast to avoid type issues with ObjectId vs String comparison
        if (!meeting.participants.includes(req.user._id as any)) {
            meeting.participants.push(req.user._id as any);
            await meeting.save();
        }
        res.json(meeting);
    } else {
        res.status(404).json({ message: 'Meeting not found' });
    }
};
