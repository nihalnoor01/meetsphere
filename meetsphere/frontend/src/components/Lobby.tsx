import React, { useEffect, useRef, useState } from 'react';

interface LobbyProps {
    roomId: string;
    onJoin: () => void;
}

const Lobby: React.FC<LobbyProps> = ({ roomId, onJoin }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const getMedia = async () => {
            try {
                const currentStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setStream(currentStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = currentStream;
                }
            } catch (err) {
                console.error(err);
                setError('Failed to access camera/microphone. Please check permissions.');
            }
        };

        getMedia();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
            <h1 className="text-3xl font-bold mb-2">Ready to join?</h1>
            <p className="text-gray-400 mb-8">Room ID: <span className="font-mono font-bold text-white">{roomId}</span></p>

            <div className="relative w-full max-w-2xl aspect-video bg-black rounded-lg overflow-hidden mb-8 shadow-2xl border border-gray-700">
                {error ? (
                    <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                ) : (
                    <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                )}
            </div>

            <div className="flex space-x-4">
                <button
                    onClick={onJoin}
                    disabled={!!error}
                    className={`px-8 py-3 rounded-full font-bold text-lg transition ${error
                        ? 'bg-gray-600 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
                        }`}
                >
                    Join Meeting
                </button>
            </div>
        </div>
    );
};

export default Lobby;
