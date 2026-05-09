import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Users, Globe, MousePointer2, Smartphone, Monitor, ShieldAlert, Clock, RefreshCw } from 'lucide-react';

const VisitorStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Native Date Formatter (No external library needed)
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(date);
    } catch (e) {
      return '--:--';
    }
  };

  const formatDay = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(date);
    } catch (e) {
      return '';
    }
  };

  const fetchStats = async () => {
    try {
      const res = await apiClient.get('/admin/visitors');
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching visitor stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center p-12 gap-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Đang tải dữ liệu truy cập...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>Thống kê truy cập (IP Real-time)</h2>
          <p className="text-gray-500 text-xs font-medium">Theo dõi mọi thiết bị đang truy cập hệ thống NovaCine</p>
        </div>
        <button 
          onClick={handleRefresh}
          className={`p-3 rounded-2xl bg-primary/10 text-primary hover:bg-primary transition-all hover:text-white ${refreshing ? 'animate-spin' : ''}`}
        >
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Tổng lượt truy cập', value: stats?.total || 0, icon: MousePointer2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Truy cập hôm nay', value: stats?.today || 0, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
          { label: 'Khách duy nhất (IP)', value: stats?.uniqueVisitors || 0, icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
          { label: 'Trạng thái', value: 'Live', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', pulse: true },
        ].map((item, i) => (
          <div key={i} className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-sm">
            <div className={`w-12 h-12 ${item.bg} rounded-2xl flex items-center justify-center mb-4`}>
              <item.icon size={24} className={item.color} />
            </div>
            <div className="text-3xl font-black text-gray-900 dark:text-white mb-1" style={{fontFamily: 'Rajdhani'}}>
              {item.value.toLocaleString()}
            </div>
            <div className="text-[10px] font-black uppercase tracking-widest text-gray-500">{item.label}</div>
            {item.pulse && <div className="absolute top-4 right-4 w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-[2.5rem] overflow-hidden shadow-xl">
        <div className="px-8 py-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
          <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Lịch sử 50 lượt truy cập mới nhất</h3>
          <span className="px-3 py-1 bg-green-500/10 text-green-500 text-[10px] font-black rounded-full uppercase tracking-widest">Update: Real-time</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-white/5">
                <th className="px-8 py-4">Thời gian</th>
                <th className="px-8 py-4">Địa chỉ IP</th>
                <th className="px-8 py-4">Thiết bị</th>
                <th className="px-8 py-4">Đường dẫn</th>
                <th className="px-8 py-4">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {stats?.recent.map((visit, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-4">
                    <div className="text-xs font-bold text-gray-700 dark:text-gray-300">
                      {formatDate(visit.timestamp)}
                    </div>
                    <div className="text-[9px] text-gray-500 uppercase font-black">
                      {formatDay(visit.timestamp)}
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex flex-col gap-1">
                        <code className="text-[10px] font-black text-primary bg-primary/5 px-2 py-0.5 rounded w-fit">
                        {visit.ip}
                        </code>
                        <div className="flex items-center gap-2">
                            <img 
                                src={`https://flagcdn.com/24x18/${visit.countryCode?.toLowerCase() || 'un'}.png`} 
                                alt={visit.countryCode}
                                className="w-4 h-3 object-cover rounded-sm shadow-sm"
                                onError={(e) => e.target.src = 'https://flagcdn.com/24x18/un.png'}
                            />
                            <span className="text-[10px] font-bold text-gray-500 uppercase">{visit.city}, {visit.country}</span>
                        </div>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                      {visit.isMobile ? <Smartphone size={14} className="text-blue-400" /> : <Monitor size={14} className="text-purple-400" />}
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter truncate max-w-[150px]">
                        {visit.userAgent}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400 italic">
                      {visit.path}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <button className="p-2 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-500 hover:text-red-500 transition-colors">
                      <ShieldAlert size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {(!stats?.recent || stats.recent.length === 0) && (
                <tr>
                  <td colSpan="5" className="px-8 py-12 text-center text-gray-500 font-medium italic text-sm">Chưa có dữ liệu truy cập nào...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VisitorStats;
