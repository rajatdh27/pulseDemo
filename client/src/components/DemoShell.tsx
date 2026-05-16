import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Clock, 
  MessageSquare, 
  Rss, 
  Zap, 
  Share2, 
  Video, 
  Download, 
  Layers, 
  Cpu, 
  Bell, 
  Activity,
  Menu,
  X,
  ChevronRight,
  Info,
  Code,
  Layout
} from 'lucide-react';
import { useNetwork } from '../contexts/NetworkContext';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/short-polling', label: 'Short Polling', icon: Clock },
  { path: '/long-polling', label: 'Long Polling', icon: MessageSquare },
  { path: '/sse', label: 'SSE', icon: Rss },
  { path: '/websockets', label: 'WebSockets', icon: Zap },
  { path: '/socket-io', label: 'Socket.IO', icon: Share2 },
  { path: '/webrtc', label: 'WebRTC', icon: Video },
  { path: '/http2-push', label: 'HTTP/2 Push', icon: Download },
  { path: '/grpc-streaming', label: 'gRPC Streaming', icon: Layers },
  { path: '/mqtt', label: 'MQTT', icon: Cpu },
  { path: '/push-notifications', label: 'Push Notifications', icon: Bell },
];

interface DemoShellProps {
  children: React.ReactNode;
  title: string;
  description: string;
}

export default function DemoShell({ children, title, description }: DemoShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'demo' | 'how' | 'when'>('demo');
  const location = useLocation();
  const navigate = useNavigate();
  const { stats, logs } = useNetwork();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out z-30`}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          {isSidebarOpen && <span className="font-bold text-xl text-blue-600">PulseDemo</span>}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center p-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400'} />
                {isSidebarOpen && <span className="ml-3 font-medium">{item.label}</span>}
                {isActive && isSidebarOpen && <ChevronRight size={16} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20">
          <div>
            <h1 className="text-lg font-bold">{title}</h1>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium flex items-center transition-colors"
              onClick={() => navigate('/compare')}
            >
              <Layout size={16} className="mr-2" />
              Compare
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors ${
                isInspectorOpen 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              onClick={() => setIsInspectorOpen(!isInspectorOpen)}
            >
              <Activity size={16} className="mr-2" />
              Inspector
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="bg-white border-b border-slate-200 px-6 flex space-x-8">
          {(['demo', 'how', 'when'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab === 'demo' ? 'Interactive Demo' : tab === 'how' ? 'How It Works' : 'When To Use'}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {activeTab === 'demo' && children}
          {activeTab === 'how' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <h2 className="text-2xl font-bold flex items-center">
                <Info className="mr-2 text-blue-500" /> Protocol Mechanics
              </h2>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-slate-600 leading-relaxed">
                  Placeholder for animated diagrams and step-by-step protocol explanation for {title}.
                </p>
              </div>
            </div>
          )}
          {activeTab === 'when' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <h2 className="text-2xl font-bold flex items-center">
                <Zap className="mr-2 text-yellow-500" /> Use Cases & Trade-offs
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                  <h3 className="font-bold text-green-800 mb-2">Pros</h3>
                  <ul className="text-green-700 text-sm space-y-2">
                    <li>• Native support in browsers (no libraries needed)</li>
                    <li>• Extremely efficient for one-way server-to-client streams</li>
                    <li>• Automatic reconnection and event ID tracking built-in</li>
                  </ul>
                </div>
                <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                  <h3 className="font-bold text-red-800 mb-2">Cons</h3>
                  <ul className="text-red-700 text-sm space-y-2">
                    <li>• Unidirectional only (Client cannot send back)</li>
                    <li>• Limited number of concurrent connections per browser/domain</li>
                    <li>• HTTP-only (cannot use binary protocols directly)</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
          
          <button 
            onClick={() => navigate('/playground')}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-lg flex items-center hover:bg-slate-800 transition-all active:scale-95 z-40"
          >
            <Code size={18} className="mr-2" />
            Show me the wire
          </button>
        </div>

        {/* Network Inspector (Slide-out) */}
        <div 
          className={`absolute top-0 right-0 h-full bg-white border-l border-slate-200 shadow-2xl transition-all duration-300 ease-in-out z-50 ${
            isInspectorOpen ? 'w-96' : 'w-0 overflow-hidden'
          }`}
        >
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold flex items-center">
              <Activity size={18} className="mr-2 text-blue-600" />
              Network Inspector
            </h3>
            <button onClick={() => setIsInspectorOpen(false)} className="p-1 hover:bg-slate-100 rounded">
              <X size={20} />
            </button>
          </div>
          <div className="p-4 space-y-6 overflow-y-auto h-[calc(100%-60px)]">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Status</span>
                <span className={`font-bold flex items-center text-sm ${
                  stats.status === 'connected' ? 'text-green-600' : 
                  stats.status === 'connecting' ? 'text-yellow-600' : 
                  'text-red-600'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    stats.status === 'connected' ? 'bg-green-500 animate-pulse' : 
                    stats.status === 'connecting' ? 'bg-yellow-500 animate-bounce' : 
                    'bg-red-500'
                  }`}></span>
                  {stats.status.charAt(0).toUpperCase() + stats.status.slice(1)}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Latency</span>
                <span className="font-bold text-sm">{stats.latency}ms</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Sent</span>
                <span className="font-bold text-sm">{(stats.bytesSent / 1024).toFixed(2)} KB</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Received</span>
                <span className="font-bold text-sm">{(stats.bytesReceived / 1024).toFixed(2)} KB</span>
              </div>
            </div>
            
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">Live Message Log</h4>
              <div className="space-y-2 font-mono text-[11px] bg-slate-900 text-slate-300 p-4 rounded-lg h-96 overflow-y-auto flex flex-col-reverse">
                {logs.map((log, i) => (
                  <div key={i} className={
                    log.type === 'sent' ? 'text-slate-500' :
                    log.type === 'received' ? 'text-yellow-400' :
                    log.type === 'error' ? 'text-red-400' :
                    'text-blue-400'
                  }>
                    [{log.timestamp}] {log.message}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
