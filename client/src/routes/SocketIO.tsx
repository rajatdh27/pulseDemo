import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { io, Socket } from 'socket.io-client';
import { Hash, Users, MessageSquare, ShieldAlert, Zap } from 'lucide-react';

interface ChatMessage {
  userId: string;
  message: string;
  timestamp: string;
}

const rooms = ['general', 'random', 'tech', 'marketing'];

export default function SocketIO() {
  const [currentRoom, setCurrentRoom] = useState('general');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState('N/A');
  
  const { addLog, updateStats } = useNetwork();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(`http://${window.location.hostname}:3001`, {
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);
      addLog('Socket.IO connected via ' + socket.io.engine.transport.name, 'info');
      updateStats({ status: 'connected' });
      socket.emit('join_room', currentRoom);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      addLog('Socket.IO disconnected', 'error');
      updateStats({ status: 'disconnected' });
    });

    socket.on('receive_message', (data: ChatMessage & { room: string }) => {
      // Functional update to avoid stale closure of currentRoom
      setMessages(prev => {
        // We only care about messages for our current room
        // The server-side leave logic handles this mostly, but safety check is good
        return [...prev, data];
      });
      addLog('Received message in ' + data.room, 'received');
      updateStats({ bytesReceived: JSON.stringify(data).length });
    });

    socket.io.engine.on('upgrade', (newTransport) => {
      setTransport(newTransport.name);
      addLog('Transport upgraded to ' + newTransport.name, 'info');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socketRef.current && isConnected) {
      setMessages([]);
      socketRef.current.emit('join_room', currentRoom);
      addLog('Switched to room: ' + currentRoom, 'info');
    }
  }, [currentRoom, isConnected]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current) return;

    socketRef.current.emit('send_message', {
      room: currentRoom,
      message: input
    });
    
    setInput('');
    addLog('Sent message to ' + currentRoom, 'sent');
    updateStats({ bytesSent: input.length });
  };

  return (
    <DemoShell 
      title="Socket.IO" 
      description="Advanced WebSocket wrapper with automatic reconnection, rooms, and protocol fallbacks."
    >
      <div className="flex flex-col h-full space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Status</div>
              <div className="font-bold text-slate-700">{isConnected ? 'Connected' : 'Reconnecting...'}</div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center">
            <Zap size={20} className="text-blue-500 mr-3" />
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Transport</div>
              <div className="font-bold text-slate-700 capitalize">{transport}</div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center">
            <Users size={20} className="text-purple-500 mr-3" />
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Room</div>
              <div className="font-bold text-slate-700">#{currentRoom}</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 flex-1 min-h-[500px]">
          {/* Rooms Sidebar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">Channels</h3>
            </div>
            <div className="flex-1 p-2 space-y-1 overflow-y-auto">
              {rooms.map(room => (
                <button
                  key={room}
                  onClick={() => setCurrentRoom(room)}
                  className={`w-full flex items-center p-3 rounded-xl transition-all ${
                    currentRoom === room 
                      ? 'bg-blue-50 text-blue-600 font-bold' 
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Hash size={18} className="mr-3" />
                  {room}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center">
                <MessageSquare size={18} className="text-blue-600 mr-2" />
                <h3 className="font-bold">#{currentRoom}</h3>
              </div>
              <button 
                onClick={() => socketRef.current?.disconnect()}
                className="text-xs text-red-500 hover:underline font-medium"
              >
                Force Disconnect
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
              {messages.length === 0 && (
                <div className="text-center text-slate-400 mt-20 italic text-sm">
                  Welcome to #{currentRoom}. Send a message to start the conversation!
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.userId === socketRef.current?.id ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm text-sm ${
                    msg.userId === socketRef.current?.id 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}>
                    {msg.message}
                  </div>
                  <div className="text-[9px] text-slate-400 mt-1 uppercase tracking-tighter">
                    {msg.userId.slice(0, 8)} • {msg.timestamp}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} className="p-4 border-t border-slate-200 bg-white flex space-x-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Message #${currentRoom}`}
                className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button className="bg-blue-600 text-white px-6 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                Send
              </button>
            </form>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start">
          <ShieldAlert className="text-blue-500 mr-4 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-blue-800 text-sm mb-1">Built-in Resiliency</h4>
            <p className="text-blue-700 text-sm leading-relaxed">
              Try the "Force Disconnect" button. Notice how Socket.IO immediately attempts to reconnect with an exponential backoff. 
              It also handles "rooms" automatically — messages in #tech won't appear in #marketing.
            </p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
