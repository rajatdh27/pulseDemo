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
  Layout,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Building2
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

interface TabContent {
  pros: string[];
  cons: string[];
  useCases: string[];
  realWorld: { name: string; logo: string }[];
}

const contentMap: Record<string, TabContent> = {
  'Short Polling': {
    pros: [
      'Extremely simple to implement on both client and server',
      'Works with any server setup (no persistent connections needed)',
      'Stateless architecture is easy to scale horizontally',
      'Native support in all browsers since the beginning of the web'
    ],
    cons: [
      'High overhead due to repeated HTTP headers and TLS handshakes',
      'Inefficient: most requests return empty or unchanged data',
      'Increases server load linearly with the number of users',
      'Updates are delayed by the polling interval (not truly real-time)'
    ],
    useCases: [
      'Low-frequency data updates (e.g., checking status every 5 mins)',
      'Simple MVPs where development speed is the priority',
      'Environments with strict firewalls that block persistent sockets'
    ],
    realWorld: [
      { name: 'Legacy Dashboards', logo: '📊' },
      { name: 'Simple Email Clients', logo: '✉️' }
    ]
  },
  'Long Polling': {
    pros: [
      'Better responsiveness than short polling (updates arrive when ready)',
      'Works over standard HTTP (no special protocol needed)',
      'Resilient to network interruptions',
      'Good fallback for environments that don\'t support WebSockets'
    ],
    cons: [
      'Server must "hold" requests, consuming resources (memory/threads)',
      'Complexity of managing request timeouts and reconnections',
      'Still has HTTP header overhead for every update',
      'Can lead to "race conditions" if multiple updates happen quickly'
    ],
    useCases: [
      'Chat applications needing standard HTTP compatibility',
      'Notification systems where updates are infrequent but urgent',
      'Fallback for old browsers'
    ],
    realWorld: [
      { name: 'Early Slack/Facebook', logo: '💬' },
      { name: 'Intercom', logo: '👋' }
    ]
  },
  'Server-Sent Events (SSE)': {
    pros: [
      'Extremely efficient for one-way server-to-client streaming',
      'Built-in automatic reconnection logic',
      'Lightweight protocol (text-based, simple framing)',
      'Native browser support via EventSource API'
    ],
    cons: [
      'One-way only (unidirectional: Server → Client)',
      'Browser connection limits (usually 6 per domain)',
      'Text-only data by default (though JSON is easily encoded)',
      'Requires a persistent connection on the server'
    ],
    useCases: [
      'Live stock tickers and sports scores',
      'News feeds and social media timelines',
      'Server health monitoring and logging'
    ],
    realWorld: [
      { name: 'Twitter Timelines', logo: '🐦' },
      { name: 'Financial Terminals', logo: '📈' }
    ]
  },
  'WebSockets': {
    pros: [
      'Full-duplex bidirectional communication',
      'Lowest possible latency for web data exchange',
      'Tiny overhead after the initial handshake (2-byte frames)',
      'Supports binary data transfer (images, audio chunks)'
    ],
    cons: [
      'Connection management complexity (heartbeats, reconnections)',
      'Harder to scale horizontally (requires Redis Pub/Sub for nodes)',
      'Can be blocked by some corporate firewalls and proxies',
      'Stateful: servers must maintain a live socket for every user'
    ],
    useCases: [
      'Multi-user collaborative tools (Miro, Google Docs)',
      'Fast-paced online multiplayer games',
      'Real-time trading and bidding platforms'
    ],
    realWorld: [
      { name: 'Discord Chat', logo: '🎧' },
      { name: 'Trello Boards', logo: '📋' }
    ]
  },
  'Socket.IO': {
    pros: [
      'Feature-rich: rooms, namespaces, and broadcasting',
      'Rock-solid automatic reconnection and transport fallbacks',
      'Binary support out of the box',
      'Massive community and ecosystem support'
    ],
    cons: [
      'Requires Socket.IO library on both client and server',
      'Heavier than raw WebSockets (some abstraction overhead)',
      'Non-standard protocol (not compatible with raw WS clients)',
      'Can be overkill for very simple use cases'
    ],
    useCases: [
      'Modern chat applications with complex room logic',
      'Real-time collaborative editors with multi-presence',
      'Reliable notification systems across diverse devices'
    ],
    realWorld: [
      { name: 'Discord Notifications', logo: '🔔' },
      { name: 'Whiteboard Apps', logo: '✏️' }
    ]
  },
  'WebRTC': {
    pros: [
      'True Peer-to-Peer data flow (bypasses the server)',
      'Extreme performance for high-bandwidth media (Audio/Video)',
      'Low latency via UDP transport',
      'Encrypted by default (DTLS/SRTP)'
    ],
    cons: [
      'High implementation complexity (signaling, ICE, STUN/TURN)',
      'Hard to troubleshoot network issues (NAT traversal)',
      'Not designed for many-to-many broadcasting without an SFU',
      'Heavy CPU usage on the client'
    ],
    useCases: [
      'Video conferencing and VoIP (Zoom-like apps)',
      'High-speed file sharing between browsers',
      'Cloud gaming and low-latency remote desktop'
    ],
    realWorld: [
      { name: 'Google Meet', logo: '📹' },
      { name: 'WhatsApp Calls', logo: '📱' }
    ]
  },
  'MQTT (IoT Protocol)': {
    pros: [
      'Extremely lightweight (perfect for low-power sensors)',
      'Topic-based Pub/Sub architecture is very flexible',
      'Supports Quality of Service (QoS) levels for delivery',
      'Efficient handling of thousands of concurrent devices'
    ],
    cons: [
      'Requires an MQTT Broker (server-side complexity)',
      'Over WebSockets, requires additional bridge or proxy',
      'Not natively built into browser APIs (requires a library)',
      'Can have high latency if the broker is overloaded'
    ],
    useCases: [
      'Smart home automation (lights, thermostats, locks)',
      'Industrial sensor monitoring and telemetry',
      'Mobile apps in areas with very poor connectivity'
    ],
    realWorld: [
      { name: 'Home Assistant', logo: '🏠' },
      { name: 'Tesla Telemetry', logo: '🏎️' }
    ]
  },
  'Push Notifications': {
    pros: [
      'Works even when the browser tab/app is completely closed',
      'Drives user re-engagement and retention',
      'Standardized across modern desktop and mobile browsers',
      'Operates at the OS level (appears in system trays)'
    ],
    cons: [
      'Requires explicit user permission (prompt fatigue)',
      'Implementation complexity (Service Workers, VAPID, GCM/APNs)',
      'Delivery is not 100% guaranteed by push providers',
      'Limited payload size and formatting'
    ],
    useCases: [
      'Breaking news and urgent alerts',
      'E-commerce order updates and shipping notices',
      'Social media "You were tagged" messages'
    ],
    realWorld: [
      { name: 'YouTube Notifications', logo: '📺' },
      { name: 'E-commerce Alerts', logo: '🛒' }
    ]
  },
  'HTTP/2 Server Push': {
    pros: [
      'Eliminates round-trip time for sub-resources (CSS, JS, Images)',
      'Server-initiated delivery of assets before the browser asks',
      'Uses existing HTTP/2 multiplexed connection',
      'Improves perceived page load speed significantly'
    ],
    cons: [
      'Being deprecated by modern browsers (Chrome) in favor of 103 Early Hints',
      'Can waste bandwidth if the browser already has the asset cached',
      'Requires HTTPS and server-side support for protocol-level push',
      'Hard to fine-tune without causing "buffer bloat"'
    ],
    useCases: [
      'Critical path CSS/JS preloading',
      'Single Page Apps (SPAs) with large dependency trees',
      'Images above the fold for faster LCP (Largest Contentful Paint)'
    ],
    realWorld: [
      { name: 'Cloudflare Edge', logo: '☁️' },
      { name: 'Akamai CDN', logo: '🌐' }
    ]
  },
  'gRPC Streaming': {
    pros: [
      'Extremely high performance via binary Protocol Buffers',
      'Native support for four different streaming modes',
      'Strongly typed contracts (IDL) ensure system-wide consistency',
      'Highly efficient header compression (HPACK)'
    ],
    cons: [
      'Requires gRPC-Web proxy for browser compatibility',
      'Not human-readable (binary format makes debugging harder)',
      'Steeper learning curve than REST or GraphQL',
      'Not all load balancers support gRPC multiplexing'
    ],
    useCases: [
      'Internal microservice-to-microservice communication',
      'High-throughput data ingestion pipelines',
      'Real-time dashboards for backend infrastructure'
    ],
    realWorld: [
      { name: 'Netflix Services', logo: '🎬' },
      { name: 'Kubernetes API', logo: '☸️' }
    ]
  }
};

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

  const info = contentMap[title] || { pros: [], cons: [], useCases: [], realWorld: [] };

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
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm leading-relaxed text-slate-600 space-y-4">
                <p>
                  This technique facilitates real-time interaction by managing the lifecycle of the network connection in a specific way.
                </p>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 font-mono text-sm text-blue-600">
                  // Connection Handshake Sequence<br/>
                  1. Client requests connection<br/>
                  2. Server validates and upgrades<br/>
                  3. Continuous data flow established
                </div>
                <p>
                  By understanding the underlying packet exchange, developers can optimize for latency, bandwidth, and battery life on mobile devices.
                </p>
              </div>
            </div>
          )}
          {activeTab === 'when' && (
            <div className="max-w-4xl mx-auto space-y-10 pb-20">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Architectural Guide</h2>
                <p className="text-slate-500 italic">Evaluating {title} for your production system.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="font-bold text-green-600 flex items-center mb-6 uppercase tracking-wider text-xs">
                    <CheckCircle2 size={16} className="mr-2" /> Why choose this?
                  </h3>
                  <ul className="space-y-4">
                    {info.pros.map((p, i) => (
                      <li key={i} className="flex items-start text-sm text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 mr-3 flex-shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="font-bold text-red-500 flex items-center mb-6 uppercase tracking-wider text-xs">
                    <AlertTriangle size={16} className="mr-2" /> Key Limitations
                  </h3>
                  <ul className="space-y-4">
                    {info.cons.map((c, i) => (
                      <li key={i} className="flex items-start text-sm text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 mr-3 flex-shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-blue-600 rounded-3xl p-10 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
                <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
                  <div>
                    <h3 className="text-2xl font-bold mb-4 flex items-center">
                      <Lightbulb className="mr-3 text-blue-200" /> Ideal Use Cases
                    </h3>
                    <div className="grid gap-3">
                      {info.useCases.map((u, i) => (
                        <div key={i} className="bg-blue-500/30 backdrop-blur-sm p-4 rounded-xl border border-white/10 text-sm font-medium">
                          {u}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-blue-200 mb-6 flex items-center">
                      <Building2 size={16} className="mr-2" /> Real-world Adoption
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {info.realWorld.map((app, i) => (
                        <div key={i} className="flex flex-col items-center p-4 bg-white/10 rounded-xl hover:bg-white/20 transition-colors cursor-default">
                          <span className="text-3xl mb-2">{app.logo}</span>
                          <span className="text-[10px] font-bold uppercase text-white/80">{app.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Decorative background circle */}
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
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
