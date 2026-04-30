import React, { createContext, useContext, useState, useCallback } from 'react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-fade-in transform transition-all border ${
              n.type === 'success' ? 'bg-green-600/90 border-green-400 text-gray-900 dark:text-white' :
              n.type === 'error' ? 'bg-red-600/90 border-red-400 text-gray-900 dark:text-white' :
              'bg-gray-800/90 border-white/20 text-gray-900 dark:text-white'
            }`}
          >
            <span className="text-xl">
              {n.type === 'success' ? '✅' : n.type === 'error' ? '❌' : '🔔'}
            </span>
            <p className="font-bold text-sm tracking-tight">{n.message}</p>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
