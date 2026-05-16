import { Link } from 'react-router-dom';
import { 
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
  ArrowRight
} from 'lucide-react';

const techniques = [
  { 
    id: 'short-polling', 
    title: 'Short Polling', 
    description: 'The "Impatient Asker" — client repeatedly requests data.', 
    icon: Clock, 
    color: 'bg-orange-100 text-orange-600',
    difficulty: 'Basic'
  },
  { 
    id: 'long-polling', 
    title: 'Long Polling', 
    description: 'The "Patient Waiter" — server holds request until data is ready.', 
    icon: MessageSquare, 
    color: 'bg-blue-100 text-blue-600',
    difficulty: 'Basic'
  },
  { 
    id: 'sse', 
    title: 'Server-Sent Events', 
    description: 'The "One-Way Megaphone" — unidirectional stream from server.', 
    icon: Rss, 
    color: 'bg-green-100 text-green-600',
    difficulty: 'Intermediate'
  },
  { 
    id: 'websockets', 
    title: 'WebSockets', 
    description: 'The "Open Phone Line" — full-duplex persistent connection.', 
    icon: Zap, 
    color: 'bg-purple-100 text-purple-600',
    difficulty: 'Intermediate'
  },
  { 
    id: 'socket-io', 
    title: 'Socket.IO', 
    description: 'WebSockets with "Training Wheels" — abstraction with fallbacks.', 
    icon: Share2, 
    color: 'bg-indigo-100 text-indigo-600',
    difficulty: 'Intermediate'
  },
  { 
    id: 'webrtc', 
    title: 'WebRTC', 
    description: 'Peer-to-Peer Magic — direct browser-to-browser communication.', 
    icon: Video, 
    color: 'bg-red-100 text-red-600',
    difficulty: 'Advanced'
  },
  { 
    id: 'http2-push', 
    title: 'HTTP/2 Push', 
    description: 'Predictive Server — server pushes assets before requested.', 
    icon: Download, 
    color: 'bg-cyan-100 text-cyan-600',
    difficulty: 'Advanced'
  },
  { 
    id: 'grpc-streaming', 
    title: 'gRPC Streaming', 
    description: 'Backend Power Tool — high-performance microservice communication.', 
    icon: Layers, 
    color: 'bg-emerald-100 text-emerald-600',
    difficulty: 'Advanced'
  },
  { 
    id: 'mqtt', 
    title: 'MQTT', 
    description: 'The IoT Whisperer — lightweight pub/sub for devices.', 
    icon: Cpu, 
    color: 'bg-slate-100 text-slate-600',
    difficulty: 'Intermediate'
  },
  { 
    id: 'push-notifications', 
    title: 'Push Notifications', 
    description: 'Wake Me Up — OS-level alerts even when tab is closed.', 
    icon: Bell, 
    color: 'bg-pink-100 text-pink-600',
    difficulty: 'Intermediate'
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">
            RealTime<span className="text-blue-600">Lab</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl">
            A learning playground where every route teaches one real-time communication technique through interactive experiments.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {techniques.map((tech) => (
            <Link 
              key={tech.id} 
              to={`/${tech.id}`}
              className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${tech.color} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                <tech.icon size={24} />
              </div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg text-slate-900">{tech.title}</h3>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                  tech.difficulty === 'Basic' ? 'bg-green-50 text-green-700 border-green-100' :
                  tech.difficulty === 'Intermediate' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                  'bg-red-50 text-red-700 border-red-100'
                }`}>
                  {tech.difficulty}
                </span>
              </div>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                {tech.description}
              </p>
              <div className="flex items-center text-blue-600 font-bold text-sm">
                Try it out
                <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">Which one should I use?</h2>
            <p className="text-blue-100 mb-6">Not sure which technique fits your project? Use our interactive decision tree to find out.</p>
            <Link 
              to="/decision-tree" 
              className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors"
            >
              Start Flowchart
            </Link>
          </div>
          <div className="bg-slate-900 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">Simulate at Scale</h2>
            <p className="text-slate-400 mb-6">Project CPU, memory, and bandwidth needs for millions of concurrent users.</p>
            <Link 
              to="/scaling-lab" 
              className="inline-flex items-center bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              Enter Scaling Lab
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
