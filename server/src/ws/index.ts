import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

export function setupWebSockets(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected via WebSocket');

    ws.on('message', (message) => {
      // Broadcast to all clients
      const data = JSON.parse(message.toString());
      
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
