import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import usePushNotifications from './usePushNotifications';

const useNotificationSetup = () => {
  const { user } = useAuth();
  const { unsubscribeFromPushNotifications } = usePushNotifications();

  useEffect(() => {
    if (user) {
      // User logged in - enable notifications
      console.log('User logged in, enabling notifications');
    }
  }, [user]);

  const disableNotifications = async () => {
    await unsubscribeFromPushNotifications();
  };

  return { disableNotifications };
};

export default useNotificationSetup;