import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import pollingRouter from './routes/polling';
import sseRouter from './routes/sse';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/polling', pollingRouter);
app.use('/api/sse', sseRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PulseDemo API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
