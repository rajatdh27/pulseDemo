import express from 'express';
import webpush from 'web-push';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const publicVapidKey = process.env.VAPID_PUBLIC_KEY!;
const privateVapidKey = process.env.VAPID_PRIVATE_KEY!;

webpush.setVapidDetails(
  process.env.VAPID_EMAIL!,
  publicVapidKey,
  privateVapidKey
);

router.post('/subscribe', (req, res) => {
  const subscription = req.body;
  
  res.status(201).json({});

  const payload = JSON.stringify({
    title: 'PulseDemo: Push Active!',
    body: 'You are now subscribed to real-time notifications.',
    icon: '/favicon.svg'
  });

  webpush.sendNotification(subscription, payload).catch(error => {
    console.error('Error sending push notification:', error);
  });
});

router.post('/notify', (req, res) => {
  const { subscription, delay } = req.body;
  
  setTimeout(() => {
    const payload = JSON.stringify({
      title: 'RealTimeLab Update',
      body: 'This notification was triggered ' + delay + ' seconds ago.',
      icon: '/favicon.svg'
    });

    webpush.sendNotification(subscription, payload).catch(error => {
      console.error('Error sending push notification:', error);
    });
  }, delay * 1000);

  res.status(202).json({ message: 'Notification scheduled' });
});

router.get('/key', (req, res) => {
  res.json({ publicKey: publicVapidKey });
});

export default router;
