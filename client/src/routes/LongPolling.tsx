import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

interface RequestLifeCycle {
  id: number;
  startTime: number;
  endTime: number | null;
  status: 'waiting' | 'resolved' | 'error';
}

export default function LongPolling() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPolling, setIsPolling] = useState(false);
  const [requestHistory, setRequestHistory] = useState<RequestLifeCycle[]>([]);
  const { addLog, updateStats } = useNetwork();
  const pollingRef = useRef(false);

  const startLongPoll = async () => {
    if (!pollingRef.current) return;

    const requestId = Date.now();
    const startTime = Date.now();
    
    setRequestHistory(prev => [...prev, { id: requestId, startTime, endTime: null, status: 'waiting' }]);
    addLog('Long poll request started...', 'sent');
    updateStats({ status: 'connecting' });

    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/polling/long`);
      const data = await response.json();
      
      const endTime = Date.now();
      setRequestHistory(prev => prev.map(req => 
        req.id === requestId ? { ...req, endTime, status: 'resolved' } : req
      ));

      setMessages(prev => [...prev, {
        id: Date.now(),
        text: data.message,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString()
      }]);

      addLog(`Received response after ${((endTime - startTime) / 1000).toFixed(1)}s`, 'received');
      updateStats({ 
        status: 'connected', 
        latency: endTime - startTime,
        bytesReceived: (messages.length + 1) * 300 // Approximation
      });

      // Immediately re-poll
      if (pollingRef.current) startLongPoll();

    } catch (error) {
      setRequestHistory(prev => prev.map(req => 
        req.id === requestId ? { ...req, endTime: Date.now(), status: 'error' } : req
      ));
      addLog('Long poll failed: ' + (error as Error).message, 'error');
      updateStats({ status: 'disconnected' });
      
      // Wait a bit before retrying on error
      if (pollingRef.current) setTimeout(startLongPoll, 3000);
    }
  };

  const togglePolling = () => {
    const nextState = !isPolling;
    setIsPolling(nextState);
    pollingRef.current = nextState;
    
    if (nextState) {
      startLongPoll();
    } else {
      updateStats({ status: 'disconnected' });
    }
  };

  return (
    <DemoShell 
      title="Long Polling" 
      description="The server holds the request open until new data is available or a timeout occurs."
    >
      <div className="grid lg:grid-cols-2 gap-8 h-full max-h-[600px]">
        {/* Chat Interface */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="font-bold">Bot Chat</h3>
            <button 
              onClick={togglePolling}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                isPolling 
                  ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isPolling ? 'Stop Waiting' : 'Start Waiting'}
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
            {messages.length === 0 && (
              <div className="text-center text-slate-400 mt-10 text-sm italic">
                No messages yet. Start polling to wait for the bot.
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
                  msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200'
                }`}>
                  {msg.text}
                  <div className={`text-[10px] mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Visualization */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col">
          <h3 className="font-bold mb-6 flex items-center">
            Request Timeline
            <span className="ml-2 text-[10px] font-normal text-slate-400 uppercase tracking-widest">(Visualizing the "Long" in Long Polling)</span>
          </h3>
          <div className="flex-1 overflow-y-auto space-y-3">
            {requestHistory.slice(-8).reverse().map(req => (
              <div key={req.id} className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>REQ_ID: {req.id.toString().slice(-6)}</span>
                  <span>{req.status.toUpperCase()}</span>
                </div>
                <div className="h-6 bg-slate-100 rounded-full relative overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      req.status === 'waiting' ? 'bg-blue-400 animate-pulse' : 
                      req.status === 'resolved' ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ 
                      width: req.status === 'waiting' ? '100%' : '100%',
                      transition: 'none'
                    }}
                  ></div>
                  {req.status === 'resolved' && (
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                      Resolved in {((req.endTime! - req.startTime) / 1000).toFixed(1)}s
                    </div>
                  )}
                  {req.status === 'waiting' && (
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                      Waiting for server...
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-100 text-xs text-slate-500">
            <p>Notice how each request hangs for several seconds. When it finishes, we immediately start another one to keep the "listener" active.</p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
