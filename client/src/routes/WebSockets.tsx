import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { MousePointer2, Send } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface DrawingAction {
  type: 'draw';
  from: Point;
  to: Point;
  color: string;
}

interface ChatAction {
  type: 'chat';
  text: string;
}

type WSAction = DrawingAction | ChatAction;

export default function WebSockets() {
  const [messages, setMessages] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const { addLog, updateStats } = useNetwork();
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);

  const drawOnCanvas = (from: Point, to: Point, color: string, emit: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.closePath();

    if (emit && wsRef.current?.readyState === WebSocket.OPEN) {
      const action: DrawingAction = { type: 'draw', from, to, color };
      const data = JSON.stringify(action);
      wsRef.current.send(data);
      updateStats({ bytesSent: data.length });
    }
  };

  useEffect(() => {
    let isMounted = true;
    let ws: WebSocket | null = null;
    let connectTimer: NodeJS.Timeout;

    const connect = () => {
      if (!isMounted) return;
      
      addLog('Connecting to WebSocket...', 'info');
      updateStats({ status: 'connecting' });
      
      ws = new WebSocket(`ws://${window.location.hostname}:3001/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMounted) {
          ws?.close();
          return;
        }
        setIsConnected(true);
        addLog('WebSocket connection established', 'info');
        updateStats({ status: 'connected' });
      };

      ws.onmessage = (event) => {
        if (!isMounted) return;
        try {
          const action = JSON.parse(event.data) as WSAction;
          if (action.type === 'draw') {
            drawOnCanvas(action.from, action.to, action.color, false);
          } else if (action.type === 'chat') {
            setMessages(prev => [...prev, action.text]);
          }
          addLog(`Received ${action.type} message`, 'received');
          updateStats({ bytesReceived: event.data.length });
        } catch (e) {
          console.error('WS Message Parse Error:', e);
        }
      };

      ws.onclose = () => {
        if (isMounted) {
          setIsConnected(false);
          addLog('WebSocket connection closed', 'info');
          updateStats({ status: 'disconnected' });
        }
        wsRef.current = null;
      };

      ws.onerror = (err) => {
        if (isMounted) {
          addLog('WebSocket error occurred', 'error');
          console.error('WS Error:', err);
        }
      };
    };

    // Use a small delay to let React StrictMode settle its double-mount
    // This prevents the "closed before established" warning in the console.
    connectTimer = setTimeout(connect, 100);

    return () => {
      isMounted = false;
      clearTimeout(connectTimer);
      if (ws) {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      }
      wsRef.current = null;
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDrawingRef.current = true;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      lastPointRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const currentPoint = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      drawOnCanvas(lastPointRef.current, currentPoint, '#3b82f6', true);
      lastPointRef.current = currentPoint;
    }
  };

  const handleMouseUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    const action: ChatAction = { type: 'chat', text: chatInput };
    const data = JSON.stringify(action);
    wsRef.current.send(data);
    setMessages(prev => [...prev, chatInput]);
    setChatInput('');
    updateStats({ bytesSent: data.length });
    addLog('Sent chat message', 'sent');
  };

  return (
    <DemoShell 
      title="WebSockets" 
      description="Persistent bidirectional communication between client and server over a single TCP connection."
    >
      <div className="flex flex-col h-full space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="font-bold text-slate-700">{isConnected ? 'Live Session Active' : 'Disconnected'}</span>
          </div>
          <div className="text-xs text-slate-500 italic">Open this page in another tab to see real-time collaboration</div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 flex-1 min-h-[500px]">
          {/* Drawing Canvas */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-600 flex items-center">
                <MousePointer2 size={16} className="mr-2" />
                Collaborative Whiteboard
              </h3>
              <button 
                onClick={() => {
                  const canvas = canvasRef.current;
                  if (canvas) canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase"
              >
                Clear Local
              </button>
            </div>
            <div className="flex-1 cursor-crosshair">
              <canvas
                ref={canvasRef}
                width={800}
                height={500}
                className="w-full h-full"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
          </div>

          {/* Real-time Chat Sidebar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-600">WebSocket Chat</h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-2 bg-slate-50/50">
              {messages.map((msg, i) => (
                <div key={i} className="bg-white p-2 rounded-lg border border-slate-100 text-sm shadow-sm">
                  {msg}
                </div>
              ))}
            </div>
            <form onSubmit={sendChat} className="p-3 border-t border-slate-200 bg-white flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Say hi..."
                className="flex-1 text-sm bg-slate-100 border-none rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
