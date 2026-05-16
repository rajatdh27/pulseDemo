import { WebSocketServer, WebSocket } from 'ws';

const messageBuffer: any[] = [];
const MAX_BUFFER = 100;

export function createWSHandler() {
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) => {
    console.log('Client connected via Raw WebSocket');

    // Send buffered messages to the new client
    messageBuffer.forEach(msg => {
      ws.send(JSON.stringify(msg));
    });

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Store in buffer
        messageBuffer.push(data);
        if (messageBuffer.length > MAX_BUFFER) messageBuffer.shift();
        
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

    ws.on('close', () => {
      console.log('Raw WebSocket Client disconnected');
    });
  });

  return wss;
}
