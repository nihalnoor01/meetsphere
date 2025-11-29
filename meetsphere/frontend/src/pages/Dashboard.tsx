import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const Dashboard: React.FC = () => {
    const [roomId, setRoomId] = useState('');
    const navigate = useNavigate();

    const createMeeting = async () => {
        try {
            const { data } = await api.post('/meeting/create');
            navigate(`/room/${data.roomId}`);
        } catch (err) {
            console.error(err);
            alert('Failed to create meeting');
        }
    };

    const joinMeeting = (e: React.FormEvent) => {
        e.preventDefault();
        if (roomId.trim()) {
            navigate(`/room/${roomId}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Navbar />
            <div className="container mx-auto p-8">
                <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                        <h2 className="text-xl font-bold mb-4">New Meeting</h2>
                        <p className="text-gray-400 mb-4">Create a new meeting and invite others.</p>
                        <button
                            onClick={createMeeting}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition"
                        >
                            Create Meeting
                        </button>
                    </div>

                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                        <h2 className="text-xl font-bold mb-4">Join Meeting</h2>
                        <p className="text-gray-400 mb-4">Enter a room ID to join an existing meeting.</p>
                        <form onSubmit={joinMeeting} className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Enter Room ID"
                                className="flex-1 p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none"
                                value={roomId}
                                onChange={(e) => setRoomId(e.target.value)}
                                required
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition"
                            >
                                Join
                            </button>
                        </form>
                    </div>
                </div>

                {/* Placeholder for Meeting History / Recordings */}
                <div className="mt-12">
                    <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
                    <p className="text-gray-400">Meeting history and recordings will appear here.</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
