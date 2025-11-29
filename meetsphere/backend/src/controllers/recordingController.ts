import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Meeting from '../models/Meeting';

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    },
});

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
});

function checkFileType(file: Express.Multer.File, cb: any) {
    const filetypes = /webm|mp4|mkv/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Error: Videos Only!');
    }
}

export const uploadRecording = async (req: Request, res: Response) => {
    const { roomId } = req.body;

    if (!req.file) {
        res.status(400).json({ message: 'No file uploaded' });
        return;
    }

    const recordingUrl = `/uploads/${req.file.filename}`;

    if (roomId) {
        await Meeting.findOneAndUpdate({ roomId }, { recordingUrl });
    }

    res.status(201).json({
        message: 'Recording uploaded successfully',
        url: recordingUrl
    });
};

export const uploadMiddleware = upload.single('recording');
