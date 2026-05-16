import React, { useState } from 'react';
import DemoShell from '../components/DemoShell';
import { Terminal, Code, Settings, Copy, Check } from 'lucide-react';

const samples: Record<string, any> = {
  'websockets-chat': {
    title: 'WebSocket Chat Message',
    request: 'UPGRADE /chat HTTP/1.1\nHost: server.com\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
    response: 'HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=',
    frame: 'Fin: 1, Opcode: 1 (Text)\nPayload Length: 12\nPayload: {"msg": "hi"}'
  },
  'sse-ticker': {
    title: 'SSE Event Stream',
    request: 'GET /api/sse HTTP/1.1\nAccept: text/event-stream\nCache-Control: no-cache',
    response: 'HTTP/1.1 200 OK\nContent-Type: text/event-stream\nConnection: keep-alive',
    frame: 'event: stock-update\ndata: {"symbol": "AAPL", "price": 150.23}\n\nevent: stock-update\ndata: {"symbol": "TSLA", "price": 702.11}'
  },
  'mqtt-sensor': {
    title: 'MQTT Connect & Publish',
    request: 'CONNECT\nProtocol: MQTT (4)\nClientID: web-client-123\nKeepAlive: 60',
    response: 'CONNACK\nReturn Code: 0 (Accepted)',
    frame: 'PUBLISH\nTopic: home/temp\nPayload: 22.5\nQoS: 1'
  }
};

export default function Playground() {
  const [selected, setSelected] = useState('websockets-chat');
  const [copied, setCopied] = useState<string | null>(null);

  const current = samples[selected];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <DemoShell 
      title="Protocol Playground" 
      description="Inspect raw wire traffic and handshakes for various protocols."
    >
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Controls */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4 flex items-center text-sm">
              <Settings size={16} className="mr-2 text-slate-400" />
              Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Scenario</label>
                <select 
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="websockets-chat">WebSocket Chat</option>
                  <option value="sse-ticker">SSE Stock Ticker</option>
                  <option value="mqtt-sensor">MQTT Sensor Data</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg shadow-blue-200">
            <h4 className="font-bold text-sm mb-2 flex items-center">
              <Terminal size={16} className="mr-2" />
              The "Handshake"
            </h4>
            <p className="text-[11px] text-blue-100 leading-relaxed">
              Most real-time protocols start with a standard HTTP request that "upgrades" the connection to a different protocol.
            </p>
          </div>
        </div>

        {/* Wire View */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Request */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Client Request</span>
                <button onClick={() => handleCopy(current.request, 'req')} className="text-slate-400 hover:text-blue-600 transition-colors">
                  {copied === 'req' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <pre className="bg-slate-900 text-slate-300 p-6 rounded-2xl overflow-x-auto font-mono text-xs leading-relaxed border border-slate-800">
                <code className="text-blue-400">{current.request}</code>
              </pre>
            </div>

            {/* Response */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Server Response</span>
                <button onClick={() => handleCopy(current.response, 'res')} className="text-slate-400 hover:text-green-600 transition-colors">
                  {copied === 'res' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <pre className="bg-slate-900 text-slate-300 p-6 rounded-2xl overflow-x-auto font-mono text-xs leading-relaxed border border-slate-800">
                <code className="text-green-400">{current.response}</code>
              </pre>
            </div>
          </div>

          {/* Data Frames */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Live Data Frames (Binary/Text)</span>
              <button onClick={() => handleCopy(current.frame, 'frame')} className="text-slate-400 hover:text-yellow-600 transition-colors">
                {copied === 'frame' ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-300 p-8 rounded-3xl overflow-x-auto font-mono text-sm leading-loose border-2 border-slate-800 shadow-2xl relative">
              <div className="absolute top-4 right-4 text-[10px] font-black text-slate-700 uppercase tracking-widest bg-slate-800 px-2 py-1 rounded">Protocol Wire</div>
              <code className="text-yellow-400">{current.frame}</code>
            </pre>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mr-4">
                <Code size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Want to see this live?</h4>
                <p className="text-sm text-slate-500">Open the <strong>Inspector</strong> on any demo page to watch real traffic.</p>
              </div>
            </div>
            <button className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
