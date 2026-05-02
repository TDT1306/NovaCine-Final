import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);
import VisitorStats from './VisitorStats';
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [comments, setComments] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, commentsRes, moviesRes] = await Promise.all([
        apiClient.get('/admin/stats'),
        apiClient.get('/admin/comments'),
        apiClient.get('/movies')
      ]);
      setStats(statsRes.data);
      setComments(commentsRes.data);
      setMovies(moviesRes.data.data || []);
    } catch {
      console.error('Admin Fetch Error: (suppressed)');
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (id) => {
    if (!window.confirm('Anh có chắc muốn xóa bình luận này không?')) return;
    try {
      await apiClient.delete(`/admin/comments/${id}`);
      setComments(comments.filter(c => c._id !== id));
    } catch {
      alert('Không thể xóa bình luận.');
    }
  };

  const deleteMovie = async (id) => {
    if (!window.confirm('Anh có chắc muốn xóa phim này không? Dữ liệu sẽ không thể khôi phục.')) return;
    try {
      await apiClient.delete(`/movies/${id}`);
      setMovies(movies.filter(m => m._id !== id));
      alert('Đã xóa phim thành công.');
    } catch {
      alert('Lỗi khi xóa phim.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-24 px-4 flex items-center justify-center">
        <div className="logo text-4xl text-primary animate-pulse font-black uppercase tracking-widest" style={{fontFamily: 'Rajdhani'}}>ADMIN PANEL...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white pt-24 pb-20 px-4 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>
              Admin <span className="text-primary">Dashboard</span>
            </h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-[0.4em]">Phòng điều khiển trung tâm NovaCine</p>
          </div>
          
          <div className="flex bg-gray-100 dark:bg-white/5 p-1.5 rounded-2xl border border-gray-100 dark:border-white/5 overflow-x-auto hide-scrollbar">
             <button 
               onClick={() => setActiveTab('stats')}
               className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'stats' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
             >
               Thống kê
             </button>
             <button 
               onClick={() => setActiveTab('movies')}
               className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'movies' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
             >
               Quản lý Phim
             </button>
             <button 
               onClick={() => setActiveTab('comments')}
               className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'comments' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
             >
               Bình luận
             </button>
             <button 
               onClick={() => setActiveTab('showtimes')}
               className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'showtimes' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
             >
               Suất Chiếu
             </button>
             <button 
               onClick={() => setActiveTab('visitors')}
               className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'visitors' ? 'bg-primary text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
             >
               📡 Lượt truy cập (IP)
             </button>
          </div>
        </div>

        {activeTab === 'stats' ? (
          <div className="space-y-10">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-panel p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 text-8xl opacity-5 group-hover:opacity-10 transition-opacity">👥</div>
                <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Tổng Người Dùng</div>
                <div className="text-5xl font-black" style={{fontFamily: 'Rajdhani'}}>{stats?.totalUsers || 0}</div>
              </div>
              <div className="glass-panel p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 text-8xl opacity-5 group-hover:opacity-10 transition-opacity">💬</div>
                <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Tổng Bình Luận</div>
                <div className="text-5xl font-black text-primary" style={{fontFamily: 'Rajdhani'}}>{stats?.totalComments || 0}</div>
              </div>
              <div className="glass-panel p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 text-8xl opacity-5 group-hover:opacity-10 transition-opacity">👁️</div>
                <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Lượt Xem Hệ Thống</div>
                <div className="text-5xl font-black" style={{fontFamily: 'Rajdhani'}}>{stats?.totalViews || 0}</div>
              </div>
            </div>

            {/* Top Movies */}
            <div className="glass-panel rounded-[2rem] p-8 md:p-10 border border-gray-100 dark:border-white/5">
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-4" style={{fontFamily: 'Rajdhani'}}>
                <span className="w-2 h-8 bg-primary rounded-full"></span> Phim Đang Thịnh Hành
              </h2>
              <div className="space-y-4">
                {stats?.topMovies?.map((m, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/[0.02] hover:bg-white/[0.05] rounded-2xl border border-gray-100 dark:border-white/5 transition-all">
                    <div className="flex items-center gap-6">
                      <span className="text-3xl font-black text-gray-800 italic" style={{fontFamily: 'Rajdhani'}}>0{i+1}</span>
                      <div className="flex flex-col">
                        <span className="font-black text-base uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>{m._id}</span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Lượt xem: {m.count}</span>
                      </div>
                    </div>
                    <Link to={`/movie/${m.slug}`} className="text-primary hover:text-gray-900 dark:hover:text-white transition-colors text-xs font-black uppercase tracking-widest">Chi tiết &rarr;</Link>
                  </div>
                ))}
              </div>
            </div>

            {/* View Chart */}
            <div className="glass-panel rounded-[2rem] p-8 md:p-10 border border-gray-100 dark:border-white/5">
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-4" style={{fontFamily: 'Rajdhani'}}>
                <span className="w-2 h-8 bg-primary rounded-full"></span> Lưu Lượng Truy Cập Bảy Ngày Qua
              </h2>
              <div className="w-full h-[300px]">
                <Line 
                  data={{
                    labels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'],
                    datasets: [{
                      label: 'Lượt xem',
                      data: [120, 190, 150, 300, 420, 600, 550], // Mock data for now
                      borderColor: '#e8001e',
                      backgroundColor: 'rgba(232, 0, 30, 0.1)',
                      borderWidth: 3,
                      fill: true,
                      tension: 0.4,
                      pointBackgroundColor: '#e8001e',
                      pointBorderColor: '#fff',
                      pointHoverBackgroundColor: '#fff',
                      pointHoverBorderColor: '#e8001e',
                      pointRadius: 4,
                      pointHoverRadius: 6,
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#888' } },
                      x: { grid: { display: false }, ticks: { color: '#888' } },
                    }
                  }}
                />
              </div>
            </div>
          </div>
        ) : activeTab === 'movies' ? (
          <div className="glass-panel rounded-[2rem] p-6 md:p-10 border border-gray-100 dark:border-white/5">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>Danh Sách Phim</h2>
              <button onClick={() => alert('Tính năng thêm phim mới đang được phát triển!')} className="bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-black px-6 py-3 rounded-xl uppercase tracking-widest text-xs transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
                + Thêm Phim
              </button>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead>
                   <tr className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] border-b border-gray-100 dark:border-white/5">
                     <th className="pb-4 px-4 w-16">Poster</th>
                     <th className="pb-4 px-4">Tên phim / Slug</th>
                     <th className="pb-4 px-4">Năm</th>
                     <th className="pb-4 px-4">Đánh giá</th>
                     <th className="pb-4 px-4 text-right">Thao tác</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                   {movies.map((m) => (
                     <tr key={m._id} className="group hover:bg-gray-100 dark:hover:bg-white/[0.02] transition-colors">
                       <td className="py-4 px-4">
                         <div className="w-12 h-16 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
                           <img src={m.thumb_url || m.thumbUrl} alt={m.name} className="w-full h-full object-cover" loading="lazy" />
                         </div>
                       </td>
                       <td className="py-4 px-4">
                         <div className="flex flex-col">
                           <span className="font-black text-sm text-gray-900 dark:text-white line-clamp-1">{m.name}</span>
                           <span className="text-[10px] text-gray-500 uppercase tracking-widest">{m.slug}</span>
                         </div>
                       </td>
                       <td className="py-4 px-4 text-xs font-bold text-gray-600 dark:text-gray-400">{m.year}</td>
                       <td className="py-4 px-4">
                         <span className="bg-primary/10 text-primary px-2 py-1 rounded-md font-black text-xs">HD {m.quality || 'Vietsub'}</span>
                       </td>
                       <td className="py-4 px-4 text-right">
                         <div className="flex justify-end gap-2">
                           <button onClick={() => alert('Chức năng sửa đang hoàn thiện!')} className="text-gray-500 hover:text-white bg-gray-200 dark:bg-white/5 hover:bg-gray-400 dark:hover:bg-white/20 transition-all text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded">
                             Sửa
                           </button>
                           <button onClick={() => deleteMovie(m._id)} className="text-primary hover:text-white bg-primary/10 hover:bg-primary transition-all text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded">
                             Xóa
                           </button>
                         </div>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          </div>
        ) : activeTab === 'showtimes' ? (
          <div className="glass-panel rounded-[2rem] p-6 md:p-10 border border-gray-100 dark:border-white/5">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3" style={{fontFamily: 'Rajdhani'}}>
                  <span className="text-primary">⚡</span> Smart Scheduler
                </h2>
                <p className="text-gray-500 text-sm mt-1 font-medium">Hệ thống AI tự động phân bổ lịch chiếu cho toàn quốc dựa trên thời lượng và phòng trống.</p>
              </div>
              <button onClick={async () => {
                if(!window.confirm('Khởi chạy hệ thống tự động tạo lịch chiếu cho hôm nay?')) return;
                try {
                  const res = await apiClient.post('/admin/generate-schedule');
                  alert(res.data.message);
                } catch {
                  alert('Lỗi: Hệ thống không thể tạo lịch chiếu.');
                }
              }} className="bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-black px-8 py-4 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-xl shadow-primary/20 transform hover:-translate-y-1 active:scale-95">
                Auto Generate Now
              </button>
            </div>
            
            <div className="text-center py-24 border border-dashed border-gray-200 dark:border-white/10 rounded-3xl bg-gray-100/50 dark:bg-white/[0.01]">
              <div className="w-24 h-24 rounded-full bg-white/5 mx-auto mb-6 flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
                <span className="text-5xl animate-pulse">🤖</span>
              </div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-2 italic">NovaCine AI Scheduler</h3>
              <p className="text-gray-500 font-medium max-w-md mx-auto leading-relaxed">
                Nhấn nút "Auto Generate" để thuật toán phân bổ hàng ngàn suất chiếu hoàn hảo trên tất cả các cụm rạp.
              </p>
            </div>
          </div>
        ) : activeTab === 'visitors' ? (
          <VisitorStats />
        ) : (
          <div className="glass-panel rounded-[2rem] p-6 md:p-10 border border-gray-100 dark:border-white/5">
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead>
                   <tr className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] border-b border-gray-100 dark:border-white/5">
                     <th className="pb-4 px-4">Người dùng</th>
                     <th className="pb-4 px-4">Nội dung</th>
                     <th className="pb-4 px-4">Đánh giá</th>
                     <th className="pb-4 px-4">Ngày</th>
                     <th className="pb-4 px-4 text-right">Thao tác</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                   {comments.map((c) => (
                     <tr key={c._id} className="group hover:bg-white/[0.02] transition-colors">
                       <td className="py-6 px-4">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/5 flex items-center justify-center font-black text-primary">
                             {c.user?.username?.charAt(0).toUpperCase()}
                           </div>
                           <div className="flex flex-col">
                             <span className="font-black text-sm">{c.user?.username}</span>
                             <span className="text-[10px] text-gray-600">{c.user?.email}</span>
                           </div>
                         </div>
                       </td>
                       <td className="py-6 px-4 max-w-xs md:max-w-md">
                         <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{c.content}</p>
                         <p className="text-[10px] text-primary font-bold mt-1 uppercase tracking-widest">Phim: {c.movieSlug}</p>
                       </td>
                       <td className="py-6 px-4">
                         <span className="bg-primary/10 text-primary px-2 py-1 rounded-md font-black text-xs">★ {c.rating}</span>
                       </td>
                       <td className="py-6 px-4 text-xs text-gray-500 font-bold">
                         {new Date(c.createdAt).toLocaleDateString()}
                       </td>
                       <td className="py-6 px-4 text-right">
                         <button 
                           onClick={() => deleteComment(c._id)}
                           className="text-gray-700 hover:text-primary transition-colors text-xs font-black uppercase tracking-widest p-2"
                         >
                           Xóa
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
               {comments.length === 0 && (
                 <div className="text-center py-20 text-gray-600 font-black uppercase tracking-widest text-xs">Không có bình luận nào để hiển thị</div>
               )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
