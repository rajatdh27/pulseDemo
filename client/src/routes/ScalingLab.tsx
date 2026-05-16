import React, { useState } from 'react';
import DemoShell from '../components/DemoShell';
import { Users, Cpu, Database, Activity, HardDrive, Info } from 'lucide-react';

type TechType = 'polling' | 'sse' | 'websockets' | 'webrtc';

export default function ScalingLab() {
  const [userCount, setUserCount] = useState(1000);
  const [tech, setTech] = useState<TechType>('polling');

  const stats = {
    polling: {
      cpu: userCount * 0.15,
      ram: userCount * 0.05,
      bandwidth: userCount * 0.8,
      infra: 'High Load Balancer requirements due to repeated handshakes.'
    },
    sse: {
      cpu: userCount * 0.08,
      ram: userCount * 0.25,
      bandwidth: userCount * 0.3,
      infra: 'Requires Sticky Sessions and high open file descriptor limits.'
    },
    websockets: {
      cpu: userCount * 0.1,
      ram: userCount * 0.4,
      bandwidth: userCount * 0.2,
      infra: 'Requires Redis Pub/Sub for multi-node message broadcasting.'
    },
    webrtc: {
      cpu: userCount * 2.5,
      ram: userCount * 1.2,
      bandwidth: userCount * 5.0,
      infra: 'Requires Turn/Stun servers and potentially SFUs (Media Servers).'
    }
  };

  const current = stats[tech];

  const formatValue = (val: number, unit: string) => {
    if (val > 1000) return `${(val / 1000).toFixed(1)}k ${unit}`;
    return `${val.toFixed(0)} ${unit}`;
  };

  return (
    <DemoShell 
      title="Scaling Lab" 
      description="Project infrastructure needs and costs at various user scales."
    >
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-10">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4 flex justify-between">
                  Concurrent Users
                  <span className="text-blue-600 text-lg font-black">{userCount.toLocaleString()}</span>
                </label>
                <input 
                  type="range" 
                  min="100" 
                  max="100000" 
                  step="100"
                  value={userCount}
                  onChange={(e) => setUserCount(parseInt(e.target.value))}
                  className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                  <span>100</span>
                  <span>50k</span>
                  <span>100k</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">Communication Technique</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['polling', 'sse', 'websockets', 'webrtc'] as TechType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTech(t)}
                      className={`py-3 px-4 rounded-xl border-2 font-bold transition-all capitalize text-sm ${
                        tech === t 
                          ? 'border-blue-600 bg-blue-50 text-blue-600' 
                          : 'border-slate-100 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                <Cpu className="text-blue-500 mb-4" size={24} />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">CPU Units</div>
                  <div className="text-2xl font-black text-slate-900">{formatValue(current.cpu, 'Cores')}</div>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                <Database className="text-purple-500 mb-4" size={24} />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Memory</div>
                  <div className="text-2xl font-black text-slate-900">{formatValue(current.ram, 'GB')}</div>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                <Activity className="text-green-500 mb-4" size={24} />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Bandwidth</div>
                  <div className="text-2xl font-black text-slate-900">{formatValue(current.bandwidth, 'Gbps')}</div>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                <HardDrive className="text-orange-500 mb-4" size={24} />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Open Conns</div>
                  <div className="text-2xl font-black text-slate-900">{userCount.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100">
            <div className="flex items-start bg-blue-50 p-6 rounded-2xl border border-blue-100">
              <Info className="text-blue-600 mr-4 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-blue-900 mb-1 uppercase tracking-tight text-sm">Infrastructure Insight</h4>
                <p className="text-blue-800 text-sm leading-relaxed">
                  {current.infra} As you scale to <strong>{userCount.toLocaleString()}</strong> users, consider implementing horizontal scaling with a 
                  distributed state store to maintain connection consistency across server nodes.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200">
            <h5 className="font-bold text-slate-800 mb-2">Polling Bottleneck</h5>
            <p className="text-xs text-slate-500 leading-relaxed">The main cost isn't data, it's the HTTP overhead and TLS handshakes for every single request.</p>
          </div>
          <div className="p-6 bg-white rounded-2xl border border-slate-200">
            <h5 className="font-bold text-slate-800 mb-2">WebSocket Memory</h5>
            <p className="text-xs text-slate-500 leading-relaxed">Each persistent connection consumes RAM. At 1M users, you need ~400GB of RAM just to keep the sockets open.</p>
          </div>
          <div className="p-6 bg-white rounded-2xl border border-slate-200">
            <h5 className="font-bold text-slate-800 mb-2">WebRTC Complexity</h5>
            <p className="text-xs text-slate-500 leading-relaxed">While peer-to-peer, group calls often need a media server (SFU) which becomes a massive bandwidth sink.</p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
