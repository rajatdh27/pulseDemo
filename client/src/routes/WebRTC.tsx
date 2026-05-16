import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { Video, VideoOff, Phone, PhoneOff, Share2, Info } from 'lucide-react';

export default function WebRTC() {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isCalling, setIsCalling] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const { addLog, updateStats } = useNetwork();
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const configuration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  useEffect(() => {
    // Small delay to prevent React StrictMode connection issues
    const timer = setTimeout(() => {
      wsRef.current = new WebSocket(`ws://${window.location.hostname}:3001/webrtc`);
      wsRef.current.onmessage = async (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'offer') {
          handleOffer(data.offer);
        } else if (data.type === 'answer') {
          handleAnswer(data.answer);
        } else if (data.type === 'candidate') {
          handleCandidate(data.candidate);
        }
      };
    }, 100);

    return () => {
      clearTimeout(timer);
      wsRef.current?.close();
      stopCall();
    };
  }, []);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };


  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      addLog('Camera and microphone activated', 'info');
    } catch (err) {
      addLog('Error accessing media devices: ' + (err as Error).message, 'error');
    }
  };

  const initPeerConnection = () => {
    const pc = new RTCPeerConnection(configuration);
    pcRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        wsRef.current?.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
        addLog('ICE candidate sent', 'sent');
      }
    };

    pc.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
      setIsConnected(true);
      addLog('Remote track received', 'received');
      updateStats({ status: 'connected' });
    };

    if (localStream) {
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    }

    return pc;
  };

  const makeCall = async () => {
    setIsCalling(true);
    const pc = initPeerConnection();
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    wsRef.current?.send(JSON.stringify({ type: 'offer', offer }));
    addLog('Call offer sent', 'sent');
    updateStats({ status: 'connecting' });
  };

  const handleOffer = async (offer: RTCSessionDescriptionInit) => {
    addLog('Call offer received', 'received');
    const pc = initPeerConnection();
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    wsRef.current?.send(JSON.stringify({ type: 'answer', answer }));
    addLog('Call answer sent', 'sent');
  };

  const handleAnswer = async (answer: RTCSessionDescriptionInit) => {
    addLog('Call answer received', 'received');
    await pcRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
  };

  const handleCandidate = async (candidate: RTCIceCandidateInit) => {
    try {
      await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
      addLog('ICE candidate added', 'info');
    } catch (err) {
      console.error('Error adding ice candidate', err);
    }
  };

  const stopCall = () => {
    pcRef.current?.close();
    pcRef.current = null;
    localStream?.getTracks().forEach(track => track.stop());
    setLocalStream(null);
    setRemoteStream(null);
    setIsCalling(false);
    setIsConnected(false);
    updateStats({ status: 'disconnected' });
    addLog('Call ended and media stopped', 'info');
  };

  return (
    <DemoShell 
      title="WebRTC" 
      description="Peer-to-Peer real-time communication for audio, video, and data."
    >
      <div className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Local Video */}
          <div className="relative group bg-slate-900 rounded-3xl overflow-hidden shadow-2xl aspect-video">
            <video 
              ref={localVideoRef} 
              autoPlay 
              muted 
              playsInline 
              className="w-full h-full object-cover mirror"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
              <span className="text-white font-bold text-sm">You (Local)</span>
            </div>
            {!localStream && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                <Video size={48} className="mb-4 opacity-20" />
                <button 
                  onClick={startLocalStream}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg"
                >
                  Enable Camera
                </button>
              </div>
            )}
          </div>

          {/* Remote Video */}
          <div className="relative group bg-slate-900 rounded-3xl overflow-hidden shadow-2xl aspect-video">
            <video 
              ref={remoteVideoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
              <span className="text-white font-bold text-sm">Remote Peer</span>
            </div>
            {!remoteStream && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                <VideoOff size={48} className="mb-4 opacity-20" />
                <p className="text-sm font-medium">Waiting for peer...</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center space-x-6">
          {!isCalling ? (
            <button 
              disabled={!localStream}
              onClick={makeCall}
              className={`flex items-center px-8 py-4 rounded-2xl font-bold transition-all shadow-xl ${
                !localStream ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700 active:scale-95'
              }`}
            >
              <Phone size={20} className="mr-3" />
              Start Peer Call
            </button>
          ) : (
            <button 
              onClick={stopCall}
              className="flex items-center px-8 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl active:scale-95"
            >
              <PhoneOff size={20} className="mr-3" />
              End Call
            </button>
          )}
          <button 
            onClick={copyLink}
            className="flex items-center px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
          >
            <Share2 size={20} className={`mr-3 ${isCopied ? 'text-green-500' : 'text-blue-600'}`} />
            {isCopied ? 'Link Copied!' : 'Share Room Link'}
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start">
          <Info className="text-blue-500 mr-4 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-blue-800 text-sm mb-1">True Peer-to-Peer</h4>
            <p className="text-blue-700 text-sm leading-relaxed">
              Once connected, the video and audio data flow <strong>directly</strong> between browsers. 
              The server is only used for the initial "signaling" (handshake) to exchange IP addresses and media capabilities. 
              Check the Network Inspector — you'll see zero message traffic during the call!
            </p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
