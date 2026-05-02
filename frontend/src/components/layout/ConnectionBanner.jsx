import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { WifiOff, RefreshCw, AlertCircle } from 'lucide-react';

const ConnectionBanner = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const checkConnection = async () => {
    try {
      await apiClient.get('/health', { timeout: 5000 });
      setIsOnline(true);
    } catch (error) {
      setIsOnline(false);
    }
  };

  useEffect(() => {
    // Kiểm tra ngay lập tức
    checkConnection();
    
    // Kiểm tra định kỳ mỗi 30 giây
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    await checkConnection();
    setTimeout(() => setRetrying(false), 1000);
  };

  if (isOnline) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-md animate-bounce">
      <div className="bg-red-600/90 backdrop-blur-xl border border-red-500/50 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl">
            <WifiOff size={20} className="animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest">Mất kết nối server</p>
            <p className="text-[10px] opacity-80 font-bold">Vui lòng kiểm tra lại mạng hoặc Replit của anh.</p>
          </div>
        </div>
        <button 
          onClick={handleRetry}
          disabled={retrying}
          className="p-2 hover:bg-white/10 rounded-lg transition-all"
        >
          <RefreshCw size={18} className={retrying ? 'animate-spin' : ''} />
        </button>
      </div>
    </div>
  );
};

export default ConnectionBanner;
