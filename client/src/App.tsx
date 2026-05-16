import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './routes/Home';
import ShortPolling from './routes/ShortPolling';
import LongPolling from './routes/LongPolling';
import SSE from './routes/SSE';
import WebSockets from './routes/WebSockets';
import SocketIO from './routes/SocketIO';
import WebRTC from './routes/WebRTC';
import HTTP2Push from './routes/HTTP2Push';
import GRPCStreaming from './routes/GRPCStreaming';
import MQTT from './routes/MQTT';
import PushNotifications from './routes/PushNotifications';
import DecisionTree from './routes/DecisionTree';
import ScalingLab from './routes/ScalingLab';
import Playground from './routes/Playground';
import CompareMode from './routes/CompareMode';

import { NetworkProvider } from './contexts/NetworkContext';

function App() {
  return (
    <NetworkProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/compare" element={<CompareMode />} />
          <Route path="/short-polling" element={<ShortPolling />} />
          <Route path="/long-polling" element={<LongPolling />} />
          <Route path="/sse" element={<SSE />} />
          <Route path="/websockets" element={<WebSockets />} />
          <Route path="/socket-io" element={<SocketIO />} />
          <Route path="/webrtc" element={<WebRTC />} />
          <Route path="/http2-push" element={<HTTP2Push />} />
          <Route path="/grpc-streaming" element={<GRPCStreaming />} />
          <Route path="/mqtt" element={<MQTT />} />
          <Route path="/push-notifications" element={<PushNotifications />} />
          <Route path="/decision-tree" element={<DecisionTree />} />
          <Route path="/scaling-lab" element={<ScalingLab />} />
          <Route path="/playground" element={<Playground />} />
        </Routes>
      </Router>
    </NetworkProvider>
  );
}

export default App;
