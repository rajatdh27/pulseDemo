import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { parse } from 'url';
import { Aedes } from 'aedes';
import { WebSocketServer } from 'ws';
// @ts-ignore
import wsStream from 'websocket-stream';

import pollingRouter from './routes/polling';
import sseRouter from './routes/sse';
import pushRouter from './routes/push';
import { createWSHandler, createWebRTCHandler } from './ws';
import { createSocketIOHandler } from './ws/socketio';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/polling', pollingRouter);
app.use('/api/sse', sseRouter);
app.use('/api/push', pushRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PulseDemo API is running' });
});

// Initialize handlers
const drawingWss = createWSHandler();
const webrtcWss = createWebRTCHandler();
const io = createSocketIOHandler();
const mqttBroker = new Aedes();
const mqttWss = new WebSocketServer({ noServer: true });

// Attach Socket.IO to the HTTP server
io.attach(httpServer);

// Handle manual upgrades to route traffic to the correct protocol
httpServer.on('upgrade', (request, socket, head) => {
  const { pathname } = parse(request.url || '');

  if (pathname === '/ws') {
    drawingWss.handleUpgrade(request, socket, head, (ws) => {
      drawingWss.emit('connection', ws, request);
    });
  } else if (pathname === '/webrtc') {
    webrtcWss.handleUpgrade(request, socket, head, (ws) => {
      webrtcWss.emit('connection', ws, request);
    });
  } else if (pathname === '/mqtt') {
    mqttWss.handleUpgrade(request, socket, head, (ws) => {
      const stream = wsStream(ws);
      mqttBroker.handle(stream);
    });
  } else if (pathname?.startsWith('/socket.io')) {
    // Socket.IO handles its own upgrades via internal listeners
  } else {
    socket.destroy();
  }
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
