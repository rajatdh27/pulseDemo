import { Aedes } from 'aedes';
import { Server as HTTPServer } from 'http';
// @ts-ignore
import ws from 'websocket-stream';

export function setupMQTT(server: HTTPServer) {
  const broker = new Aedes();
  
  // Attach aedes to the existing server via WebSockets
  ws.createServer({ server, path: '/mqtt' }, broker.handle as any);

  broker.on('client', (client: any) => {
    console.log('MQTT Client Connected:', client.id);
  });

  broker.on('publish', (packet: any, client: any) => {
    if (client) {
      console.log('MQTT Publish from', client.id, 'on', packet.topic);
    }
  });

  return broker;
}
