import React, { useState, useEffect, useRef } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import mqtt from 'mqtt';
import { Thermometer, Lightbulb, Lock, Unlock, Radio, Send } from 'lucide-react';

interface Device {
  id: string;
  name: string;
  topic: string;
  type: 'temp' | 'light' | 'lock';
  value: any;
}

export default function MQTT() {
  const [devices, setDevices] = useState<Device[]>([
    { id: '1', name: 'Living Room Temp', topic: 'home/livingroom/temp', type: 'temp', value: 22.5 },
    { id: '2', name: 'Kitchen Light', topic: 'home/kitchen/light', type: 'light', value: 'off' },
    { id: '3', name: 'Front Door', topic: 'home/security/door', type: 'lock', value: 'locked' },
  ]);
  
  const [messages, setMessages] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [subscriptionTopic, setSubscriptionTopic] = useState('home/#');
  
  const { addLog, updateStats } = useNetwork();
  const clientRef = useRef<mqtt.MqttClient | null>(null);

  useEffect(() => {
    const client = mqtt.connect(`ws://${window.location.hostname}:3001/mqtt`);
    clientRef.current = client;

    client.on('connect', () => {
      setIsConnected(true);
      addLog('MQTT connected over WebSockets', 'info');
      updateStats({ status: 'connected' });
      client.subscribe(subscriptionTopic);
    });

    client.on('message', (topic, payload) => {
      const message = payload.toString();
      setMessages(prev => [{ topic, message, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
      
      // Update local device state if topic matches
      setDevices(prev => prev.map(d => {
        if (d.topic === topic) {
          return { ...d, value: message };
        }
        return d;
      }));

      addLog(`MQTT: [${topic}] ${message}`, 'received');
      updateStats({ bytesReceived: message.length });
    });

    client.on('error', (err) => {
      addLog('MQTT error: ' + err.message, 'error');
      updateStats({ status: 'disconnected' });
    });

    return () => {
      client.end();
    };
  }, []);

  const publish = (topic: string, message: string) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish(topic, message);
      addLog(`MQTT Publish: [${topic}] ${message}`, 'sent');
      updateStats({ bytesSent: message.length });
    }
  };

  const handleDeviceAction = (device: Device) => {
    let newValue;
    if (device.type === 'light') {
      newValue = device.value === 'on' ? 'off' : 'on';
    } else if (device.type === 'lock') {
      newValue = device.value === 'locked' ? 'unlocked' : 'locked';
    } else if (device.type === 'temp') {
      newValue = (parseFloat(device.value) + (Math.random() > 0.5 ? 0.5 : -0.5)).toFixed(1);
    }
    publish(device.topic, newValue.toString());
  };

  return (
    <DemoShell 
      title="MQTT (IoT Protocol)" 
      description="Lightweight Publish/Subscribe messaging protocol ideal for IoT and low-bandwidth sensors."
    >
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Device Controls */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-6 flex items-center">
              <Radio size={18} className="mr-2 text-blue-600" />
              Smart Home Simulator
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {devices.map(device => (
                <div key={device.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Topic: {device.topic}</div>
                      <div className="font-bold text-slate-700">{device.name}</div>
                    </div>
                    <div className={`p-2 rounded-lg ${
                      device.type === 'light' && device.value === 'on' ? 'bg-yellow-100 text-yellow-600' :
                      device.type === 'lock' && device.value === 'unlocked' ? 'bg-green-100 text-green-600' :
                      'bg-slate-200 text-slate-500'
                    }`}>
                      {device.type === 'temp' ? <Thermometer size={18} /> :
                       device.type === 'light' ? <Lightbulb size={18} /> :
                       device.value === 'locked' ? <Lock size={18} /> : <Unlock size={18} />}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-mono font-bold text-slate-900">
                      {device.type === 'temp' ? `${device.value}°C` : device.value.toUpperCase()}
                    </span>
                    <button 
                      onClick={() => handleDeviceAction(device)}
                      className="text-[10px] font-bold bg-white border border-slate-200 px-3 py-1 rounded-lg hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all uppercase"
                    >
                      {device.type === 'temp' ? 'Update' : 'Toggle'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl shadow-xl overflow-hidden font-mono text-xs">
            <h4 className="text-blue-400 font-bold mb-4 flex items-center">
              <Send size={14} className="mr-2" /> Live MQTT Broker Feed
            </h4>
            <div className="space-y-2 h-48 overflow-y-auto flex flex-col-reverse">
              {messages.map((m, i) => (
                <div key={i} className="border-l-2 border-slate-700 pl-3 py-1">
                  <span className="text-slate-500">[{m.time}]</span> <span className="text-yellow-500">{m.topic}</span> <span className="text-white">→</span> {m.message}
                </div>
              ))}
              {messages.length === 0 && <div className="text-slate-600 italic">Waiting for messages...</div>}
            </div>
          </div>
        </div>

        {/* Subscription Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4">Topic Subscription</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              MQTT uses topic-based routing. You can subscribe to specific topics or use wildcards like <code>+</code> (single level) or <code>#</code> (multi-level).
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Active Subscription</label>
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    value={subscriptionTopic}
                    onChange={(e) => setSubscriptionTopic(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button 
                    onClick={() => {
                      if (clientRef.current) {
                        clientRef.current.unsubscribe('home/#'); // Simple cleanup for demo
                        clientRef.current.subscribe(subscriptionTopic);
                        addLog('Subscribed to: ' + subscriptionTopic, 'info');
                      }
                    }}
                    className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700"
                  >
                    <Radio size={16} />
                  </button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-[10px] text-blue-700">
                <strong>Try this:</strong> Change the subscription to <code>home/+/temp</code> and see how only temperature updates flow in.
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
