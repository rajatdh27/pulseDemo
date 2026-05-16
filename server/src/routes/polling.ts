import express from 'express';

const router = express.Router();

router.get('/time', (req, res) => {
  res.json({
    time: new Date().toLocaleTimeString(),
    timestamp: Date.now()
  });
});

export default router;
