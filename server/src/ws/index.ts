import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

const messageBuffer: any[] = [];
const MAX_BUFFER = 100;

export function setupWebSockets(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected via WebSocket');

    // Send buffered messages to the new client
    messageBuffer.forEach(msg => {
      ws.send(JSON.stringify(msg));
    });

    ws.on('message', (message) => {
      // Broadcast to all clients
      const data = JSON.parse(message.toString());
      
      // Store in buffer
      messageBuffer.push(data);
      if (messageBuffer.length > MAX_BUFFER) messageBuffer.shift();
      
      // Basic signaling: if it has a target, we could send only to that target
      // For this demo, we broadcast signaling data to others
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    });

    ws.on('close', () => {
      console.log('Client disconnected');
    });
  });

  return wss;
}
