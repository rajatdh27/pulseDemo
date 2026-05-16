import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';

export default function ShortPolling() {
  const [isPolling, setIsPolling] = useState(false);
  const [intervalTime, setIntervalTime] = useState(2);
  const [serverTime, setServerTime] = useState<string | null>(null);
  const [stats, setLocalStats] = useState({
    requestsMade: 0,
    bytesUsed: 0,
    usefulUpdates: 0,
    wastedRequests: 0,
  });
  
  const { addLog, updateStats } = useNetwork();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastTimeRef = useRef<string | null>(null);

  const poll = async () => {
    const startTime = Date.now();
    setLocalStats(prev => ({ ...prev, requestsMade: prev.requestsMade + 1 }));
    addLog('GET /api/polling/time', 'sent');
    updateStats({ status: 'connecting', bytesSent: (stats.requestsMade + 1) * 150 }); // Assume 150 bytes per request

    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/polling/time`);
      const data = await response.json();
      const endTime = Date.now();
      const latency = endTime - startTime;
      
      const responseSize = JSON.stringify(data).length;
      
      setLocalStats(prev => {
        const isNew = data.time !== lastTimeRef.current;
        if (isNew) {
          lastTimeRef.current = data.time;
          return {
            ...prev,
            bytesUsed: prev.bytesUsed + responseSize,
            usefulUpdates: prev.usefulUpdates + 1
          };
        } else {
          return {
            ...prev,
            bytesUsed: prev.bytesUsed + responseSize,
            wastedRequests: prev.wastedRequests + 1
          };
        }
      });

      setServerTime(data.time);
      addLog(`Received: ${data.time} (${latency}ms)`, 'received');
      updateStats({ 
        status: 'connected', 
        latency, 
        bytesReceived: stats.bytesUsed + responseSize 
      });

    } catch (error) {
      addLog('Polling error: ' + (error as Error).message, 'error');
      updateStats({ status: 'disconnected' });
    }
  };

  useEffect(() => {
    if (isPolling) {
      poll(); // Initial poll
      timerRef.current = setInterval(poll, intervalTime * 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      updateStats({ status: 'disconnected' });
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPolling, intervalTime]);

  return (
    <DemoShell 
      title="Short Polling" 
      description="The client repeatedly requests data from the server at fixed intervals."
    >
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Server Time</h2>
          <div className="text-6xl font-mono font-bold text-slate-900 tabular-nums">
            {serverTime || '--:--:--'}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4">Controls</h3>
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2 flex justify-between">
                  Polling Interval <span>{intervalTime} seconds</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={intervalTime}
                  onChange={(e) => setIntervalTime(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                />
              </div>
              <button 
                onClick={() => setIsPolling(!isPolling)}
                className={`w-full py-3 rounded-xl font-bold transition-colors ${
                  isPolling 
                    ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isPolling ? 'Stop Polling' : 'Start Polling'}
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4">Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Requests made</span>
                <span className="font-bold">{stats.requestsMade}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Bytes used</span>
                <span className="font-bold">{(stats.bytesUsed / 1024).toFixed(2)} KB</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Useful updates</span>
                <span className="font-bold text-green-700">{stats.usefulUpdates}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-sm text-orange-700">Wasted requests</span>
                <span className="font-bold text-orange-700">{stats.wastedRequests}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
