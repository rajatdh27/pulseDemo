import React, { useState, useEffect } from 'react';
import DemoShell from '../components/DemoShell';
import { BarChart3, ArrowRight, Zap, Clock, Database, Play, RotateCcw } from 'lucide-react';

type Tech = 'polling' | 'sse' | 'websockets';

export default function CompareMode() {
  const [techA, setTechA] = useState<Tech>('polling');
  const [techB, setTechB] = useState<Tech>('websockets');
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [progress, setProgress] = useState(0);

  const results = {
    polling: { latency: 150, bandwidth: 450, cpu: 12 },
    sse: { latency: 45, bandwidth: 80, cpu: 5 },
    websockets: { latency: 22, bandwidth: 40, cpu: 3 },
  };

  const startBenchmark = () => {
    setIsBenchmarking(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsBenchmarking(false);
          return 100;
        }
        return p + 5;
      });
    }, 100);
  };

  const MetricBar = ({ label, value, max, unit, color }: any) => (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
        <span>{label}</span>
        <span>{value} {unit}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${color}`}
          style={{ width: `${(value / max) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <DemoShell 
      title="Compare Mode" 
      description="Head-to-head protocol performance benchmark."
    >
      <div className="space-y-8">
        <div className="flex justify-center items-center space-x-6">
          <select 
            value={techA} 
            onChange={(e) => setTechA(e.target.value as Tech)}
            className="p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="polling">Short Polling</option>
            <option value="sse">SSE</option>
            <option value="websockets">WebSockets</option>
          </select>
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-400 text-xs italic">VS</div>
          <select 
            value={techB} 
            onChange={(e) => setTechB(e.target.value as Tech)}
            className="p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="polling">Short Polling</option>
            <option value="sse">SSE</option>
            <option value="websockets" selected>WebSockets</option>
          </select>
        </div>

        <div className="flex justify-center">
          <button 
            onClick={startBenchmark}
            disabled={isBenchmarking}
            className="flex items-center px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 disabled:opacity-50"
          >
            {isBenchmarking ? `Benchmarking ${progress}%` : 'Run Comparison'}
            {!isBenchmarking && <Play size={18} className="ml-2" />}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 relative">
          {isBenchmarking && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 rounded-3xl flex items-center justify-center">
              <div className="w-64 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-100" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {[techA, techB].map((t, i) => (
            <div key={i} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900 capitalize">{t}</h3>
                <div className={`p-2 rounded-lg ${i === 0 ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                  <Zap size={20} />
                </div>
              </div>

              <div className="space-y-6">
                <MetricBar 
                  label="Avg Latency" 
                  value={results[t].latency} 
                  max={200} 
                  unit="ms" 
                  color="bg-orange-500" 
                />
                <MetricBar 
                  label="Bandwidth Overhead" 
                  value={results[t].bandwidth} 
                  max={500} 
                  unit="KB" 
                  color="bg-blue-500" 
                />
                <MetricBar 
                  label="Server CPU Cost" 
                  value={results[t].cpu} 
                  max={15} 
                  unit="%" 
                  color="bg-green-500" 
                />
              </div>

              <div className="pt-6 border-t border-slate-50">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Verdict</div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  {t === 'polling' ? 'Simple to implement but extremely wasteful for high-frequency data.' :
                   t === 'sse' ? 'Highly efficient for server-to-client streaming with low overhead.' :
                   'The ultimate choice for low-latency bidirectional interaction.'}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-slate-900 p-8 rounded-3xl text-white">
          <div className="flex items-center mb-6">
            <BarChart3 className="text-blue-400 mr-3" />
            <h3 className="text-lg font-bold">The Efficiency Gap</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">
            When comparing these techniques, focus on <strong>overhead</strong>. A standard HTTP header is ~500 bytes. 
            Short polling sends these headers <em>every few seconds</em>. WebSockets send them <em>once</em> during the handshake, 
            then use tiny 2-byte frames for actual data. This is why WebSockets often use 10x less bandwidth for the same task.
          </p>
        </div>
      </div>
    </DemoShell>
  );
}
