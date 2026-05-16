import express from 'express';

const router = express.Router();

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const stocks = [
    { symbol: 'AAPL', price: 150 },
    { symbol: 'TSLA', price: 700 },
    { symbol: 'AMZN', price: 3300 },
    { symbol: 'GOOG', price: 2800 },
    { symbol: 'MSFT', price: 290 },
  ];

  const sendUpdate = () => {
    stocks.forEach(stock => {
      const change = (Math.random() - 0.5) * 2;
      stock.price = parseFloat((stock.price + change).toFixed(2));
    });

    res.write(`data: ${JSON.stringify(stocks)}\n\n`);
  };

  const interval = setInterval(sendUpdate, 1000);

  req.on('close', () => {
    clearInterval(interval);
  });
});

export default router;
