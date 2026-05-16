import React, { useState } from 'react';
import DemoShell from '../components/DemoShell';
import { ChevronRight, HelpCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Question {
  id: string;
  text: string;
  options: {
    text: string;
    nextId?: string;
    recommendation?: string;
  }[];
}

const tree: Record<string, Question> = {
  start: {
    id: 'start',
    text: 'Is the communication one-way (Server → Client) or two-way (Bidirectional)?',
    options: [
      { text: 'One-Way (Server to Client)', nextId: 'one-way' },
      { text: 'Two-Way (Bidirectional)', nextId: 'two-way' },
    ]
  },
  'one-way': {
    id: 'one-way',
    text: 'Do you need OS-level alerts even when the browser tab is closed?',
    options: [
      { text: 'Yes, offline notifications', recommendation: 'push-notifications' },
      { text: 'No, just live updates in the app', nextId: 'sse-or-polling' },
    ]
  },
  'sse-or-polling': {
    id: 'sse-or-polling',
    text: 'Are you building a simple MVP or a high-frequency dashboard?',
    options: [
      { text: 'Simple MVP / Low frequency', recommendation: 'short-polling' },
      { text: 'High frequency (e.g. Stocks)', recommendation: 'sse' },
    ]
  },
  'two-way': {
    id: 'two-way',
    text: 'Are you transmitting heavy media (Audio/Video) or small data packets (Chat/JSON)?',
    options: [
      { text: 'Audio / Video / Large Files', recommendation: 'webrtc' },
      { text: 'Small Data / Messages', nextId: 'iot-or-app' },
    ]
  },
  'iot-or-app': {
    id: 'iot-or-app',
    text: 'Is this for an IoT/Sensor network or a Web/Mobile application?',
    options: [
      { text: 'IoT / Low Power Devices', recommendation: 'mqtt' },
      { text: 'Web / Mobile Application', nextId: 'ws-or-socketio' },
    ]
  },
  'ws-or-socketio': {
    id: 'ws-or-socketio',
    text: 'Do you need advanced features like rooms, auto-reconnect, and fallbacks out of the box?',
    options: [
      { text: 'Yes, make it easy', recommendation: 'socket-io' },
      { text: 'No, I want low-level control', recommendation: 'websockets' },
    ]
  }
};

const recommendations: Record<string, any> = {
  'short-polling': { title: 'Short Polling', path: '/short-polling', desc: 'Best for simple projects where simplicity is more important than efficiency.' },
  'sse': { title: 'Server-Sent Events', path: '/sse', desc: 'Perfect for unidirectional live streams like stock tickers or news feeds.' },
  'websockets': { title: 'WebSockets', path: '/websockets', desc: 'The gold standard for low-latency, bidirectional web communication.' },
  'socket-io': { title: 'Socket.IO', path: '/socket-io', desc: 'Ideal for apps needing rooms, reliability, and broad browser support.' },
  'webrtc': { title: 'WebRTC', path: '/webrtc', desc: 'The only choice for high-performance peer-to-peer audio and video.' },
  'mqtt': { title: 'MQTT', path: '/mqtt', desc: 'The industry standard for IoT and lightweight sensor communication.' },
  'push-notifications': { title: 'Push Notifications', path: '/push-notifications', desc: 'Required for re-engaging users when they are not on your site.' },
};

export default function DecisionTree() {
  const [currentId, setCurrentId] = useState('start');
  const [history, setHistory] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const handleOption = (option: any) => {
    if (option.recommendation) {
      setResult(option.recommendation);
    } else {
      setHistory([...history, currentId]);
      setCurrentId(option.nextId);
    }
  };

  const reset = () => {
    setCurrentId('start');
    setHistory([]);
    setResult(null);
  };

  const currentQuestion = tree[currentId];

  return (
    <DemoShell 
      title="Decision Tree" 
      description="Interactive guide to help you choose the right communication protocol."
    >
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden min-h-[400px] flex flex-col">
          <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center text-blue-600">
              <HelpCircle size={24} className="mr-3" />
              <span className="font-bold uppercase tracking-widest text-xs">Architectural Guide</span>
            </div>
            {history.length > 0 && (
              <button onClick={reset} className="text-slate-400 hover:text-slate-600 flex items-center text-xs font-bold transition-colors">
                <RotateCcw size={14} className="mr-1" /> START OVER
              </button>
            )}
          </div>

          <div className="flex-1 p-10 flex flex-col justify-center">
            {!result ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                  {currentQuestion.text}
                </h2>
                <div className="grid gap-4">
                  {currentQuestion.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleOption(opt)}
                      className="group flex items-center justify-between p-6 rounded-2xl border-2 border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                    >
                      <span className="font-bold text-slate-700 group-hover:text-blue-700">{opt.text}</span>
                      <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center space-y-8 animate-in zoom-in duration-500">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full mx-auto flex items-center justify-center">
                  <CheckCircle2 size={40} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Our Recommendation</h3>
                  <h2 className="text-4xl font-black text-slate-900 mb-4">{recommendations[result].title}</h2>
                  <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
                    {recommendations[result].desc}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <Link 
                    to={recommendations[result].path}
                    className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
                  >
                    Try the {recommendations[result].title} Demo
                  </Link>
                  <button 
                    onClick={reset}
                    className="px-10 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                  >
                    Start Over
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center space-x-3">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Scalability First</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center space-x-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Latency Matters</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center space-x-3">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Reliability Driven</span>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
