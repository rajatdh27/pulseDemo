import React, { useState, useEffect } from 'react';
import DemoShell from '../components/DemoShell';
import { useNetwork } from '../contexts/NetworkContext';
import { Bell, BellOff, Send, Clock, ShieldAlert } from 'lucide-react';

export default function PushNotifications() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [delay, setDelay] = useState(5);
  const [isPending, setIsPending] = useState(false);
  
  const { addLog, updateStats } = useNetwork();

  useEffect(() => {
    checkSubscription();
  }, []);

  const checkSubscription = async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
      setIsSubscribed(!!sub);
    }
  };

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribe = async () => {
    try {
      addLog('Registering Service Worker...', 'info');
      const registration = await navigator.serviceWorker.register('/sw.js');
      
      const response = await fetch('http://localhost:3001/api/push/key');
      const { publicKey } = await response.json();
      
      addLog('Requesting push permission...', 'info');
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
      
      await fetch('http://localhost:3001/api/push/subscribe', {
        method: 'POST',
        body: JSON.stringify(sub),
        headers: { 'Content-Type': 'application/json' }
      });
      
      setSubscription(sub);
      setIsSubscribed(true);
      addLog('Subscribed to push notifications', 'info');
      updateStats({ status: 'connected' });
    } catch (err) {
      addLog('Subscription failed: ' + (err as Error).message, 'error');
    }
  };

  const unsubscribe = async () => {
    if (subscription) {
      await subscription.unsubscribe();
      setSubscription(null);
      setIsSubscribed(false);
      addLog('Unsubscribed from push notifications', 'info');
      updateStats({ status: 'disconnected' });
    }
  };

  const triggerNotification = async () => {
    if (!subscription) return;
    
    setIsPending(true);
    addLog(`Scheduling notification in ${delay}s...`, 'sent');
    
    await fetch(`http://${window.location.hostname}:3001/api/push/notify`, {
      method: 'POST',
      body: JSON.stringify({ subscription, delay }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    setTimeout(() => {
      setIsPending(false);
    }, delay * 1000);
  };

  return (
    <DemoShell 
      title="Push Notifications" 
      description="Deliver messages to users even when they aren't actively using your site."
    >
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
            isSubscribed ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {isSubscribed ? <Bell size={40} className="animate-bounce" /> : <BellOff size={40} />}
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {isSubscribed ? 'Notifications Active' : 'Stay Updated'}
          </h2>
          <p className="text-slate-500 mb-8">
            {isSubscribed 
              ? 'Your browser is ready to receive notifications from our server.' 
              : 'Enable notifications to see how the Web Push API works behind the scenes.'}
          </p>
          <button 
            onClick={isSubscribed ? unsubscribe : subscribe}
            className={`px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 ${
              isSubscribed 
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isSubscribed ? 'Disable Notifications' : 'Enable Notifications'}
          </button>
        </div>

        {isSubscribed && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-bold flex items-center">
              <Clock size={18} className="mr-2 text-blue-600" />
              Test the "Tab Closed" Experience
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Set a delay, trigger the notification, and then <strong>close this tab</strong> or switch windows. 
              The notification will appear even though the site isn't active.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Delay (seconds)</label>
                <input 
                  type="number" 
                  value={delay}
                  onChange={(e) => setDelay(parseInt(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button 
                disabled={isPending}
                onClick={triggerNotification}
                className={`flex-1 sm:flex-[2] flex items-center justify-center rounded-xl font-bold transition-all shadow-md ${
                  isPending 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95'
                }`}
              >
                <Send size={18} className="mr-2" />
                {isPending ? 'Notification Scheduled...' : 'Trigger & Close Tab'}
              </button>
            </div>
          </div>
        )}

        <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex items-start">
          <ShieldAlert className="text-amber-500 mr-4 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-amber-800 text-sm mb-1">OS-Level Communication</h4>
            <p className="text-amber-700 text-sm leading-relaxed">
              Unlike WebSockets or SSE, Push Notifications don't rely on an active tab. 
              The browser's Service Worker acts as a background proxy that stays alive even when the website is closed. 
              This is how apps like WhatsApp or Slack wake you up on your phone or desktop.
            </p>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
