import express from 'express';

const router = express.Router();

router.get('/time', (req, res) => {
  res.json({
    time: new Date().toLocaleTimeString(),
    timestamp: Date.now()
  });
});

router.get('/long', async (req, res) => {
  const waitTime = Math.floor(Math.random() * 8000) + 2000; // 2-10 seconds
  
  await new Promise(resolve => setTimeout(resolve, waitTime));
  
  const messages = [
    "Hello! How are you?",
    "I was waiting for something to happen.",
    "Did you know long polling is more efficient than short polling?",
    "I'm a bot, and I respond whenever I feel like it.",
    "The connection was held open for " + (waitTime / 1000).toFixed(1) + " seconds."
  ];
  
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  
  res.json({
    message: randomMessage,
    waitTime,
    timestamp: Date.now()
  });
});

export default router;
