import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface Stock {
  symbol: string;
  price: number;
  change?: number;
}

export default function SSE() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const { addLog, updateStats } = useNetwork();
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = () => {
    if (eventSourceRef.current) return;

    addLog('Connecting to SSE stream...', 'info');
    updateStats({ status: 'connecting' });
    
    const es = new EventSource(`http://${window.location.hostname}:3001/api/sse/stream`);
    eventSourceRef.current = es;

    es.onopen = () => {
      setIsConnected(true);
      addLog('SSE connection opened', 'info');
      updateStats({ status: 'connected' });
    };

    es.onmessage = (event) => {
      const data = JSON.parse(event.data) as Stock[];
      setStocks(prev => {
        if (prev.length === 0) return data;
        return data.map((stock, i) => ({
          ...stock,
          change: stock.price - prev[i].price
        }));
      });
      addLog('Received SSE update: ' + event.data.slice(0, 50) + '...', 'received');
      updateStats({ bytesReceived: stocks.length * 100 }); // Approximation
    };

    es.onerror = () => {
      setIsConnected(false);
      addLog('SSE connection error', 'error');
      updateStats({ status: 'disconnected' });
      es.close();
      eventSourceRef.current = null;
    };
  };

  const disconnect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setIsConnected(false);
      addLog('SSE connection closed', 'info');
      updateStats({ status: 'disconnected' });
    }
  };

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) eventSourceRef.current.close();
    };
  }, []);

  return (
    <DemoShell 
      title="Server-Sent Events (SSE)" 
      description="A standard for pushing data from server to client over a persistent HTTP connection."
    >
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Live Stock Ticker</h2>
          <button 
            onClick={isConnected ? disconnect : connect}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              isConnected 
                ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isConnected ? 'Stop Stream' : 'Start Stream'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {stocks.length === 0 && (
            <div className="col-span-full py-20 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
              Connect to start receiving live updates
            </div>
          )}
          {stocks.map((stock) => (
            <div key={stock.symbol} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
              <div className="text-xs font-bold text-slate-500 mb-1">{stock.symbol}</div>
              <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                ${stock.price.toFixed(2)}
              </div>
              {stock.change !== undefined && (
                <div className={`text-xs font-bold flex items-center mt-2 ${
                  stock.change >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stock.change >= 0 ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex items-start">
          <AlertCircle className="text-amber-500 mr-4 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-amber-800 text-sm mb-1">One-Way Street</h4>
            <p className="text-amber-700 text-sm leading-relaxed">
              Notice that we only open ONE connection and the server pushes data indefinitely. 
              However, the client cannot send data back through this same connection. 
              Try the "Send Message" button below — it's disabled for a reason!
            </p>
            <button disabled className="mt-4 px-4 py-2 bg-slate-200 text-slate-400 rounded-lg text-xs font-bold cursor-not-allowed">
              Send data back (Not possible with SSE)
            </button>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
