import React, { useEffect, useRef, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import Peer from 'simple-peer';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaMicrophone, FaMicrophoneSlash, FaVideo, FaVideoSlash, FaDesktop, FaPhoneSlash, FaComment } from 'react-icons/fa';

interface VideoRoomProps {
  roomId: string;
}

interface PeerData {
  peerId: string;
  peer: Peer.Instance;
}

interface Message {
  user: string;
  text: string;
  time: string;
}

const VideoRoom: React.FC<VideoRoomProps> = ({ roomId }) => {
  const { user } = useAuth();
  const [peers, setPeers] = useState<PeerData[]>([]);
  const socketRef = useRef<Socket>();
  const userVideo = useRef<HTMLVideoElement>(null);
  const peersRef = useRef<{ peerId: string; peer: Peer.Instance }[]>([]);
  const [stream, setStream] = useState<MediaStream>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenStreamRef = useRef<MediaStream>();

  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');

    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((currentStream) => {
      setStream(currentStream);
      if (userVideo.current) {
        userVideo.current.srcObject = currentStream;
      }

      socketRef.current?.emit('join-room', roomId, user?._id);

      socketRef.current?.on('user-connected', (userId: string) => {
        const peer = createPeer(userId, socketRef.current?.id || '', currentStream);
        peersRef.current.push({ peerId: userId, peer });
        setPeers((users) => [...users, { peerId: userId, peer }]);
      });

      socketRef.current?.on('user-disconnected', (userId: string) => {
        const peerObj = peersRef.current.find((p) => p.peerId === userId);
        if (peerObj) {
          peerObj.peer.destroy();
        }
        const newPeers = peersRef.current.filter((p) => p.peerId !== userId);
        peersRef.current = newPeers;
        setPeers(newPeers);
      });

      socketRef.current?.on('signal-data', (data: { from: string; signal: any }) => {
        const item = peersRef.current.find((p) => p.peerId === data.from);
        if (item) {
          item.peer.signal(data.signal);
        } else {
          const peer = addPeer(data.signal, data.from, currentStream);
          peersRef.current.push({ peerId: data.from, peer });
          setPeers((users) => [...users, { peerId: data.from, peer }]);
        }
      });

      socketRef.current?.on('message-received', (data: { user: string; message: string }) => {
        setMessages((prev) => [...prev, { user: data.user, text: data.message, time: new Date().toLocaleTimeString() }]);
      });
    });

    return () => {
      socketRef.current?.disconnect();
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [roomId, user]);

  function createPeer(userToSignal: string, callerID: string, stream: MediaStream) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on('signal', (signal: any) => {
      socketRef.current?.emit('signal', { to: userToSignal, from: callerID, signal, roomId });
    });

    return peer;
  }

  function addPeer(incomingSignal: any, callerID: string, stream: MediaStream) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
    });

    peer.on('signal', (signal: any) => {
      socketRef.current?.emit('signal', { to: callerID, from: socketRef.current?.id, signal, roomId });
    });

    peer.signal(incomingSignal);

    return peer;
  }

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks()[0].enabled = !stream.getAudioTracks()[0].enabled;
      setIsMuted(!stream.getAudioTracks()[0].enabled);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks()[0].enabled = !stream.getVideoTracks()[0].enabled;
      setIsVideoOff(!stream.getVideoTracks()[0].enabled);
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop screen share
      screenStreamRef.current?.getTracks().forEach(track => track.stop());
      setIsScreenSharing(false);

      // Switch back to camera
      const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const videoTrack = cameraStream.getVideoTracks()[0];

      if (userVideo.current) {
        userVideo.current.srcObject = cameraStream;
      }

      peersRef.current.forEach(({ peer }) => {
        peer.replaceTrack(peer.streams[0].getVideoTracks()[0], videoTrack, peer.streams[0]);
      });
      setStream(cameraStream);
    } else {
      // Start screen share
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ cursor: true } as any);
        screenStreamRef.current = screenStream;
        const screenTrack = screenStream.getVideoTracks()[0];

        if (userVideo.current) {
          userVideo.current.srcObject = screenStream;
        }

        peersRef.current.forEach(({ peer }) => {
          peer.replaceTrack(peer.streams[0].getVideoTracks()[0], screenTrack, peer.streams[0]);
        });

        setIsScreenSharing(true);

        screenTrack.onended = () => {
          toggleScreenShare(); // Revert when user stops sharing via browser UI
        };

      } catch (err) {
        console.error("Failed to share screen", err);
      }
    }
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      socketRef.current?.emit('chat-message', { roomId, message: newMessage, user: user?.name });
      setMessages((prev) => [...prev, { user: 'You', text: newMessage, time: new Date().toLocaleTimeString() }]);
      setNewMessage('');
    }
  };

  const leaveMeeting = () => {
    navigate('/dashboard');
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-800 p-4 flex justify-between items-center shadow-md z-10">
          <h2 className="text-xl font-bold">Meeting Room</h2>
          <div className="flex items-center space-x-4">
            <div className="bg-gray-700 px-4 py-2 rounded flex items-center space-x-2">
              <span className="text-gray-300 text-sm">Room ID:</span>
              <code className="font-mono font-bold text-white select-all">{roomId}</code>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(roomId);
                alert('Room ID copied to clipboard!');
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition"
            >
              Copy
            </button>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 overflow-y-auto">
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video ref={userVideo} muted autoPlay playsInline className="w-full h-full object-cover" />
            <span className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-sm">You {isScreenSharing && '(Screen)'}</span>
          </div>
          {peers.map((peer) => (
            <VideoCard key={peer.peerId} peer={peer.peer} />
          ))}
        </div>

        <div className="h-20 bg-gray-800 flex items-center justify-center space-x-6 px-4">
          <button onClick={toggleMute} className={`p-4 rounded-full ${isMuted ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'}`}>
            {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
          </button>
          <button onClick={toggleVideo} className={`p-4 rounded-full ${isVideoOff ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'}`}>
            {isVideoOff ? <FaVideoSlash /> : <FaVideo />}
          </button>
          <button onClick={toggleScreenShare} className={`p-4 rounded-full ${isScreenSharing ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'}`}>
            <FaDesktop />
          </button>
          <button onClick={() => setShowChat(!showChat)} className={`p-4 rounded-full ${showChat ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'}`}>
            <FaComment />
          </button>
          <button onClick={leaveMeeting} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-bold flex items-center space-x-2">
            <FaPhoneSlash /> <span>Leave</span>
          </button>
        </div>
      </div>

      {showChat && (
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-700 font-bold text-lg">Chat</div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.user === 'You' ? 'items-end' : 'items-start'}`}>
                <div className={`px-4 py-2 rounded-lg max-w-[80%] ${msg.user === 'You' ? 'bg-blue-600' : 'bg-gray-700'}`}>
                  <p className="text-xs text-gray-300 mb-1">{msg.user}</p>
                  <p>{msg.text}</p>
                </div>
                <span className="text-xs text-gray-500 mt-1">{msg.time}</span>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="p-4 border-t border-gray-700 flex">
            <input
              type="text"
              className="flex-1 bg-gray-700 rounded-l px-4 py-2 focus:outline-none"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button type="submit" className="bg-blue-600 px-4 py-2 rounded-r hover:bg-blue-700">Send</button>
          </form>
        </div>
      )}
    </div>
  );
};

const VideoCard: React.FC<{ peer: Peer.Instance }> = ({ peer }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    peer.on('stream', (stream: MediaStream) => {
      if (ref.current) {
        ref.current.srcObject = stream;
      }
    });
  }, [peer]);

  return (
    <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
      <video ref={ref} autoPlay playsInline className="w-full h-full object-cover" />
    </div>
  );
};

export default VideoRoom;
