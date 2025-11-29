import { Server, Socket } from 'socket.io';

export const setupSocket = (io: Server) => {
    io.on('connection', (socket: Socket) => {
        console.log('User connected:', socket.id);

        socket.on('join-room', (roomId: string, userId: string) => {
            socket.join(roomId);
            socket.to(roomId).emit('user-connected', userId);
            console.log(`User ${userId} joined room ${roomId}`);

            socket.on('disconnect', () => {
                socket.to(roomId).emit('user-disconnected', userId);
                console.log(`User ${userId} disconnected from room ${roomId}`);
            });
        });

        socket.on('signal', (data: { roomId: string; signal: any; to: string }) => {
            io.to(data.to).emit('signal-data', {
                signal: data.signal,
                from: socket.id
            });
        });

        socket.on('chat-message', (data: { roomId: string; message: string; user: any }) => {
            io.to(data.roomId).emit('message-received', data);
        });

        socket.on('mute-user', (data: { roomId: string; userId: string; muted: boolean }) => {
            io.to(data.roomId).emit('user-muted', { userId: data.userId, muted: data.muted });
        });
    });
};
