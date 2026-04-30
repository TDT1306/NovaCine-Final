import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiClient.get('/admin/stats');
        setStats(res.data);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="h-screen bg-white dark:bg-[#141414] flex items-center justify-center text-gray-900 dark:text-white">Đang tải dữ liệu máy chủ...</div>;
  }

  if (!stats) {
    return <div className="h-screen bg-white dark:bg-[#141414] text-red-500 flex items-center justify-center">Lỗi lấy dữ liệu.</div>;
  }

  return (
    <div className="bg-white dark:bg-[#141414] min-h-screen pt-24 pb-12 px-4 md:px-12 text-gray-900 dark:text-white">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard - Thống kê Truy cập</h1>
        <Link to="/" className="bg-gray-800 px-4 py-2 rounded hover:bg-gray-700">Về Trang Chủ</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-gray-600 dark:text-gray-400 text-lg mb-2">Tổng số lượt truy cập API</h2>
          <p className="text-5xl font-black text-[#e50914]">{stats.totalVisits}</p>
        </div>
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-gray-600 dark:text-gray-400 text-lg mb-2">Số lượng IP Khách truy cập</h2>
          <p className="text-5xl font-black text-blue-500">{stats.uniqueVisitors}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-bold mb-4 border-b border-gray-800 pb-2">Lượt truy cập 7 ngày gần nhất</h2>
          <div className="space-y-4">
            {stats.recentVisits.map((day, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="text-gray-300 font-mono">{day._id}</span>
                <span className="bg-green-900/30 text-green-400 px-3 py-1 rounded-full text-sm font-bold">
                  {day.count} lượt
                </span>
              </div>
            ))}
            {stats.recentVisits.length === 0 && <p className="text-gray-500">Chưa có dữ liệu</p>}
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-bold mb-4 border-b border-gray-800 pb-2">Top 10 IP truy cập nhiều nhất</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
              <thead className="text-xs text-gray-500 uppercase bg-gray-800/50">
                <tr>
                  <th className="px-4 py-3">Địa chỉ IP</th>
                  <th className="px-4 py-3">Số lượt</th>
                  <th className="px-4 py-3">Truy cập cuối</th>
                </tr>
              </thead>
              <tbody>
                {stats.topIps.map((ip, idx) => (
                  <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800/30">
                    <td className="px-4 py-3 font-mono text-gray-900 dark:text-white">{ip._id === '::1' || ip._id === '127.0.0.1' ? 'Localhost (Chủ server)' : ip._id}</td>
                    <td className="px-4 py-3 font-bold text-blue-400">{ip.count}</td>
                    <td className="px-4 py-3">{new Date(ip.lastVisit).toLocaleString('vi-VN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
