import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import authRoutes from './routes/auth';
import meetingRoutes from './routes/meeting';
import recordingRoutes from './routes/recording';
import path from 'path';
import { setupSocket } from './socket/socketHandler';

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || '*',
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/meeting', meetingRoutes);
app.use('/api/recording', recordingRoutes);

const uploadsPath = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

setupSocket(io);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.send('MeetSphere API is running');
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
