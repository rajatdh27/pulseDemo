import DemoShell from '../components/DemoShell';

export default function ShortPolling() {
  return (
    <DemoShell 
      title="Short Polling" 
      description="The client repeatedly requests data from the server at fixed intervals."
    >
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Server Time</h2>
          <div className="text-6xl font-mono font-bold text-slate-900 tabular-nums">
            12:45:32
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4">Controls</h3>
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2 flex justify-between">
                  Polling Interval <span>2 seconds</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="30" 
                  defaultValue="2"
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                />
              </div>
              <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors">
                Start Polling
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold mb-4">Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Requests made</span>
                <span className="font-bold">47</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Bytes used</span>
                <span className="font-bold">12.4 KB</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Useful updates</span>
                <span className="font-bold text-green-700">3</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-sm text-orange-700">Wasted requests</span>
                <span className="font-bold text-orange-700">44</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
