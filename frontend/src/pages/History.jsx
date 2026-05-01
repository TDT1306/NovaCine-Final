import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import MovieCard from '../components/MovieCard';
import { Helmet } from 'react-helmet-async';
import BookingHistory from '../components/history/BookingHistory';
import { Play, CreditCard, Trash2 } from 'lucide-react';

const History = () => {
  const [history, setHistory] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('watch'); // 'watch' or 'booking'

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const [historyRes, profileRes] = await Promise.all([
        apiClient.get('/history').catch(() => ({ data: [] })),
        apiClient.get('/auth/me').catch(() => ({ data: { data: null } }))
      ]);
      setHistory(historyRes.data || []);
      if(profileRes.data && profileRes.data.data) {
         setProfile(profileRes.data.data);
      }
    } catch {
      console.error('History Fetch Error');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Anh có chắc muốn xóa sạch dấu vết xem phim không ạ?')) return;
    try {
      await apiClient.delete('/history');
      setHistory([]);
    } catch {
      alert('Không thể xóa lịch sử.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-32 px-4 flex items-center justify-center">
        <div className="text-primary text-2xl font-black animate-pulse uppercase tracking-widest" style={{fontFamily: 'Rajdhani'}}>Đang tìm lại ký ức...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white pt-28 pb-20 px-4 md:px-12">
      <Helmet>
        <title>Lịch Sử {activeTab === 'watch' ? 'Xem Phim' : 'Giao Dịch'} - NovaCine</title>
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>
              BẢN GHI <span className="text-primary">{activeTab === 'watch' ? 'CÁ NHÂN' : 'GIAO DỊCH'}</span>
            </h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-[0.4em]">Quản lý hoạt động của anh tại NovaCine</p>
            {profile && (
               <div className="mt-4 flex items-center gap-4 bg-gray-100 dark:bg-white/5 p-4 rounded-2xl border border-gray-200 dark:border-white/10 w-fit">
                  <div className="flex flex-col">
                     <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Hạng Thành Viên</span>
                     <span className={`text-xl font-black uppercase tracking-tighter ${profile.membershipTier === 'DIAMOND' ? 'text-blue-400' : profile.membershipTier === 'GOLD' ? 'text-yellow-500' : profile.membershipTier === 'SILVER' ? 'text-gray-400' : 'text-primary'}`}>{profile.membershipTier || 'MEMBER'}</span>
                  </div>
                  <div className="w-px h-8 bg-gray-300 dark:bg-white/10"></div>
                  <div className="flex flex-col">
                     <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Nova Points</span>
                     <span className="text-xl font-black text-gray-900 dark:text-white">{profile.novaPoints || 0} Pts</span>
                  </div>
               </div>
            )}
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-2xl border border-gray-200 dark:border-white/10 backdrop-blur-md">
            <button 
              onClick={() => setActiveTab('watch')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'watch' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              <Play size={14} /> Phim đã xem
            </button>
            <button 
              onClick={() => setActiveTab('booking')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'booking' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              <CreditCard size={14} /> Lịch sử đặt vé
            </button>
          </div>
        </div>

        {activeTab === 'watch' ? (
          <div className="space-y-8">
             <div className="flex justify-end">
               {history.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors text-[10px] font-black uppercase tracking-widest"
                >
                  <Trash2 size={12} /> Xóa sạch lịch sử
                </button>
              )}
             </div>

            {history.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {history.map((item) => (
                  <div key={item._id} className="relative group">
                    <MovieCard 
                      movie={{
                        slug: item.movieSlug,
                        name: item.movieName,
                        thumb_url: item.thumbUrl,
                        poster: item.thumbUrl
                      }} 
                    />
                    <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                       <span className="bg-black/60 backdrop-blur-md text-[10px] font-black px-2 py-1 rounded text-gray-900 dark:text-white/70">
                         {new Date(item.viewedAt || item.watchedAt).toLocaleDateString()}
                       </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32 glass-panel rounded-[3rem] border border-dashed border-gray-100 dark:border-white/5">
                <div className="text-7xl mb-6 opacity-20">🎞️</div>
                <h3 className="text-xl font-bold text-gray-600 uppercase tracking-widest">Anh chưa xem bộ phim nào cả ạ!</h3>
                <p className="text-gray-700 text-sm mt-2">Hãy khám phá thế giới điện ảnh ngay thôi.</p>
              </div>
            )}
          </div>
        ) : (
          <BookingHistory />
        )}
      </div>
    </div>
  );
};

export default History;

