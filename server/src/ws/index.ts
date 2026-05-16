import { WebSocketServer, WebSocket } from 'ws';

// Separate buffers for different types of messages
const drawingBuffer: any[] = [];
const MAX_BUFFER = 100;

export function createWSHandler() {
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) => {
    console.log('Client connected via Drawing WebSocket');

    // Send buffered messages to the new client
    drawingBuffer.forEach(msg => {
      ws.send(JSON.stringify(msg));
    });

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Store drawing/chat actions in buffer
        if (data.type === 'draw' || data.type === 'chat') {
          drawingBuffer.push(data);
          if (drawingBuffer.length > MAX_BUFFER) drawingBuffer.shift();
        }
        
        // Broadcast to others
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (e) {
        console.error('WS Broadcast Error:', e);
      }
    });
  });

  return wss;
}

export function createWebRTCHandler() {
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) => {
    console.log('Client connected via WebRTC Signaling');

    ws.on('message', (message) => {
      // Signaling data is transient, do NOT buffer it
      try {
        const data = JSON.parse(message.toString());
        
        // Broadcast signaling data (offers/answers/candidates) to other peers
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (e) {
        console.error('WebRTC Signaling Error:', e);
      }
    });
  });

  return wss;
}
