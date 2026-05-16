import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';

import pollingRouter from './routes/polling';
import sseRouter from './routes/sse';
import pushRouter from './routes/push';
import { setupWebSockets } from './ws';
import { setupSocketIO } from './ws/socketio';
import { setupMQTT } from './mqtt';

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

setupWebSockets(httpServer);
setupSocketIO(httpServer);
setupMQTT(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
