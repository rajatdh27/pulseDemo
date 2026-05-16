import React, { useState, useEffect } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { Layers, ArrowRight, Play, Server, User, Info } from 'lucide-react';

type GRPCMode = 'unary' | 'server-stream' | 'client-stream' | 'bidi';

interface Message {
  id: number;
  direction: 'up' | 'down';
  timestamp: number;
}

export default function GRPCStreaming() {
  const [activeMode, setActiveMode] = useState<GRPCMode>('unary');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const { addLog } = useNetwork();

  const modes = [
    { id: 'unary', name: 'Unary', desc: 'Single request, single response.' },
    { id: 'server-stream', name: 'Server Streaming', desc: 'Single request, multiple responses.' },
    { id: 'client-stream', name: 'Client Streaming', desc: 'Multiple requests, single response.' },
    { id: 'bidi', name: 'Bidirectional', desc: 'Multiple requests, multiple responses.' },
  ];

  const startSimulation = () => {
    setIsSimulating(true);
    setMessages([]);
    addLog(`Starting gRPC ${activeMode} simulation...`, 'info');

    const send = (id: number) => setMessages(prev => [...prev, { id, direction: 'up', timestamp: Date.now() }]);
    const receive = (id: number) => setMessages(prev => [...prev, { id, direction: 'down', timestamp: Date.now() }]);

    if (activeMode === 'unary') {
      send(1);
      setTimeout(() => receive(1), 800);
    } else if (activeMode === 'server-stream') {
      send(1);
      [1, 2, 3, 4, 5].forEach((i) => {
        setTimeout(() => receive(i), 800 + (i * 400));
      });
    } else if (activeMode === 'client-stream') {
      [1, 2, 3, 4, 5].forEach((i) => {
        setTimeout(() => send(i), i * 400);
      });
      setTimeout(() => receive(1), 2400);
    } else if (activeMode === 'bidi') {
      [1, 2, 3, 4, 5].forEach((i) => {
        setTimeout(() => {
          send(i);
          setTimeout(() => receive(i), 600);
        }, i * 600);
      });
    }

    setTimeout(() => setIsSimulating(false), 4000);
  };

  return (
    <DemoShell 
      title="gRPC Streaming" 
      description="High-performance, cross-language RPC framework supporting four streaming modes."
    >
      <div className="space-y-8">
        <div className="grid md:grid-cols-4 gap-4">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id as GRPCMode)}
              className={`p-4 rounded-2xl border transition-all text-left ${
                activeMode === mode.id 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
              }`}
            >
              <div className="font-bold text-sm mb-1">{mode.name}</div>
              <div className={`text-[10px] leading-tight ${activeMode === mode.id ? 'text-blue-100' : 'text-slate-400'}`}>
                {mode.desc}
              </div>
            </button>
          ))}
        </div>

        <div className="bg-white p-12 rounded-3xl border border-slate-200 shadow-sm relative min-h-[400px] flex flex-col items-center justify-center">
          <div className="flex items-center justify-between w-full max-w-2xl relative z-10">
            {/* Client Node */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center shadow-inner mb-3">
                <User size={32} className="text-slate-400" />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase">Client</span>
            </div>

            {/* Connection Line */}
            <div className="flex-1 h-1 bg-slate-100 mx-8 rounded-full relative overflow-hidden">
              {messages.map((msg) => (
                <div 
                  key={msg.id + '-' + msg.direction}
                  className={`absolute w-3 h-3 rounded-full shadow-lg transition-all duration-1000 ease-linear ${
                    msg.direction === 'up' ? 'bg-blue-500' : 'bg-green-500'
                  }`}
                  style={{ 
                    left: msg.direction === 'up' ? '0%' : '100%',
                    transform: `translateX(${msg.direction === 'up' ? 'calc(0% + 1000%)' : 'calc(100% - 1100%)'})`,
                    animation: `${msg.direction === 'up' ? 'flow-right' : 'flow-left'} 1s linear forwards`
                  }}
                ></div>
              ))}
            </div>

            {/* Server Node */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center shadow-inner mb-3">
                <Server size={32} className="text-slate-400" />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase">Server</span>
            </div>
          </div>

          <div className="mt-16">
            <button 
              onClick={startSimulation}
              disabled={isSimulating}
              className="flex items-center px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-50"
            >
              <Play size={20} className="mr-3 text-blue-400" />
              Simulate {activeMode.replace('-', ' ')}
            </button>
          </div>

          <style dangerouslySetInnerHTML={{ __html: `
            @keyframes flow-right {
              from { left: 0%; opacity: 1; }
              to { left: 100%; opacity: 0; }
            }
            @keyframes flow-left {
              from { left: 100%; opacity: 1; }
              to { left: 0%; opacity: 0; }
            }
          ` }} />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-4 flex items-center">
              <Layers size={18} className="mr-2 text-blue-600" />
              Why use gRPC?
            </h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start">
                <ArrowRight size={14} className="mr-2 mt-1 text-blue-500" />
                <span><strong>Efficiency:</strong> Uses Protocol Buffers (binary format) instead of JSON.</span>
              </li>
              <li className="flex items-start">
                <ArrowRight size={14} className="mr-2 mt-1 text-blue-500" />
                <span><strong>Streaming:</strong> Native support for long-lived streams in both directions.</span>
              </li>
              <li className="flex items-start">
                <ArrowRight size={14} className="mr-2 mt-1 text-blue-500" />
                <span><strong>Strong Typing:</strong> Contract-first development with <code>.proto</code> files.</span>
              </li>
            </ul>
          </div>
          <div className="bg-indigo-50 p-8 rounded-3xl border border-indigo-100">
            <h4 className="font-bold text-indigo-900 mb-4 flex items-center">
              <Info size={18} className="mr-2 text-indigo-600" />
              Microservices First
            </h4>
            <p className="text-sm text-indigo-700 leading-relaxed">
              gRPC is primarily used for communication <strong>between</strong> backend services. 
              While <code>grpc-web</code> allows browsers to join the party, the real magic happens in high-throughput internal systems.
            </p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
