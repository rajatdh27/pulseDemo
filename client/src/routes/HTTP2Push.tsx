import React, { useState, useEffect } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { Zap, Play, RotateCcw, Info } from 'lucide-react';

interface Resource {
  name: string;
  type: 'html' | 'css' | 'js' | 'img';
  startTime: number;
  duration: number;
  pushed?: boolean;
}

export default function HTTP2Push() {
  const [loading, setLoading] = useState(false);
  const [h1Resources, setH1Resources] = useState<Resource[]>([]);
  const [h2Resources, setH2Resources] = useState<Resource[]>([]);
  const { addLog } = useNetwork();

  const startDemo = () => {
    setLoading(true);
    setH1Resources([]);
    setH2Resources([]);
    addLog('Starting HTTP load comparison...', 'info');

    // Simulate HTTP/1.1 (Waterfall/Sequential)
    const h1: Resource[] = [
      { name: 'index.html', type: 'html', startTime: 0, duration: 200 },
      { name: 'style.css', type: 'css', startTime: 210, duration: 300 },
      { name: 'app.js', type: 'js', startTime: 520, duration: 400 },
      { name: 'hero.png', type: 'img', startTime: 930, duration: 600 },
    ];

    // Simulate HTTP/2 with Push (Parallel/Anticipated)
    const h2: Resource[] = [
      { name: 'index.html', type: 'html', startTime: 0, duration: 200 },
      { name: 'style.css', type: 'css', startTime: 20, duration: 250, pushed: true },
      { name: 'app.js', type: 'js', startTime: 30, duration: 350, pushed: true },
      { name: 'hero.png', type: 'img', startTime: 40, duration: 500, pushed: true },
    ];

    setTimeout(() => {
      setH1Resources(h1);
      setH2Resources(h2);
      setLoading(false);
      addLog('Load comparison complete.', 'info');
    }, 1500);
  };

  const Waterfall = ({ resources, title }: { resources: Resource[], title: string }) => {
    const maxTime = 1600;
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold mb-4 text-slate-700 flex justify-between items-center">
          {title}
          <span className="text-[10px] font-mono text-slate-400">Total: {resources.length ? Math.max(...resources.map(r => r.startTime + r.duration)) : 0}ms</span>
        </h3>
        <div className="space-y-3 font-mono text-[10px]">
          {resources.map((res, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between">
                <span className={res.pushed ? 'text-blue-600 font-bold' : 'text-slate-500'}>
                  {res.name} {res.pushed && '(PUSHED)'}
                </span>
                <span>{res.duration}ms</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full relative overflow-hidden">
                <div 
                  className={`h-full absolute rounded-full ${
                    res.pushed ? 'bg-blue-500' : 
                    res.type === 'html' ? 'bg-orange-400' :
                    res.type === 'css' ? 'bg-purple-400' :
                    res.type === 'js' ? 'bg-yellow-400' : 'bg-green-400'
                  }`}
                  style={{ 
                    left: `${(res.startTime / maxTime) * 100}%`,
                    width: `${(res.duration / maxTime) * 100}%`
                  }}
                ></div>
              </div>
            </div>
          ))}
          {!resources.length && <div className="py-20 text-center text-slate-300 italic">Click Start to simulate</div>}
        </div>
      </div>
    );
  };

  return (
    <DemoShell 
      title="HTTP/2 Server Push" 
      description="The server sends resources to the client before the client even requests them."
    >
      <div className="space-y-8">
        <div className="flex justify-center space-x-4">
          <button 
            onClick={startDemo}
            disabled={loading}
            className="flex items-center px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50"
          >
            <Play size={18} className="mr-2" />
            Start Comparison
          </button>
          <button 
            onClick={() => { setH1Resources([]); setH2Resources([]); }}
            className="flex items-center px-8 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
          >
            <RotateCcw size={18} className="mr-2" />
            Reset
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Waterfall title="HTTP/1.1 (Sequential)" resources={h1Resources} />
          <Waterfall title="HTTP/2 with Server Push" resources={h2Resources} />
        </div>

        <div className="bg-blue-50 border border-blue-100 p-8 rounded-3xl">
          <div className="flex items-start mb-6">
            <Zap className="text-blue-600 mr-4 flex-shrink-0" />
            <div>
              <h3 className="text-xl font-bold text-blue-900 mb-2">Eliminating the "Round Trip"</h3>
              <p className="text-blue-700 leading-relaxed">
                In HTTP/1.1, the browser must first parse the <code>index.html</code>, see the CSS/JS links, and then make NEW requests for them. 
                With <strong>HTTP/2 Server Push</strong>, the server says: "I know you're going to need this CSS and JS for this HTML page, so I'm sending them now."
              </p>
            </div>
          </div>
          
          <div className="bg-white/50 rounded-2xl p-6 border border-blue-100 flex items-center">
            <Info className="text-blue-500 mr-4 flex-shrink-0" />
            <p className="text-xs text-blue-800 italic">
              <strong>Note:</strong> While revolutionary, Server Push is being deprecated in some browsers (like Chrome) in favor of <code>103 Early Hints</code>, 
              which is a more flexible way to achieve similar performance gains.
            </p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
