import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import Lobby from '../components/Lobby';
import VideoRoom from '../components/VideoRoom';

const Meeting: React.FC = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const [joined, setJoined] = useState(false);

    const handleJoin = () => {
        setJoined(true);
    };

    if (!joined) {
        return <Lobby roomId={roomId!} onJoin={handleJoin} />;
    }

    return (
        <div className="h-screen bg-gray-900 text-white">
            <VideoRoom roomId={roomId!} />
        </div>
    );
};

export default Meeting;
