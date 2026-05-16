import aedes from 'aedes';
import { createServer, Server as HTTPServer } from 'http';
import ws from 'websocket-stream';

export function setupMQTT(server: HTTPServer) {
  const broker = new aedes();
  
  // Attach aedes to the existing server via WebSockets
  ws.createServer({ server, path: '/mqtt' }, broker.handle as any);

  broker.on('client', (client) => {
    console.log('MQTT Client Connected:', client.id);
  });

  broker.on('publish', (packet, client) => {
    if (client) {
      console.log('MQTT Publish from', client.id, 'on', packet.topic);
    }
  });

  return broker;
}
