import { useEffect } from 'react';

const usePushNotifications = () => {
  useEffect(() => {
    // Check if Service Worker is supported
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.ready.then(registration => {
        // Request notification permission
        if (Notification.permission === 'default') {
          Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
              subscribeToPushNotifications(registration);
            }
          });
        } else if (Notification.permission === 'granted') {
          subscribeToPushNotifications(registration);
        }
      });
    }
  }, []);

  const subscribeToPushNotifications = async (registration) => {
    try {
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY,
      });

      // Send subscription to backend
      const token = localStorage.getItem('token');
      await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subscription: subscription.toJSON() })
      });

      console.log('Push notifications subscribed');
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
    }
  };

  const unsubscribeFromPushNotifications = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        const token = localStorage.getItem('token');
        await fetch('/api/notifications/unsubscribe', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log('Push notifications unsubscribed');
      }
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error);
    }
  };

  return { unsubscribeFromPushNotifications };
};

export default usePushNotifications;