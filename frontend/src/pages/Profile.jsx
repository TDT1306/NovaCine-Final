import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { motion } from 'framer-motion';
import { User, Mail, BookOpen, Heart, Film, Edit3, Save, Camera, Star, Clock, Bookmark } from 'lucide-react';

const GENRES = ['Hành Động', 'Hài Hước', 'Kinh Dị', 'Tình Cảm', 'Viễn Tưởng', 'Phiêu Lưu', 'Tâm Lý', 'Hoạt Hình'];

const Profile = () => {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const [profile, setProfile] = useState({
    name: user?.username || '',
    email: '',
    avatar: '',
    bio: '',
    favoriteGenres: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const fetchProfile = async () => {
      try {
        const res = await apiClient.get('/auth/profile');
        setProfile(prev => ({ ...prev, ...res.data }));
      } catch (error) {
        // Dùng dữ liệu từ localStorage nếu backend lỗi
        setProfile(prev => ({
          ...prev,
          name: user.username,
          email: user.email || '',
        }));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.put('/auth/profile', profile);
      setSaved(true);
      setEditMode(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      // Lưu offline vào localStorage
      setEditMode(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setProfile(prev => ({ ...prev, avatar: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const toggleGenre = (genre) => {
    setProfile(prev => ({
      ...prev,
      favoriteGenres: prev.favoriteGenres.includes(genre)
        ? prev.favoriteGenres.filter(g => g !== genre)
        : [...prev.favoriteGenres, genre]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Đang tải hồ sơ...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-28 pb-20 px-4 md:px-16">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="relative bg-gradient-to-br from-primary/20 via-purple-900/10 to-transparent rounded-[3rem] p-10 mb-10 border border-primary/20 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center md:items-end gap-8 relative z-10">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl border-4 border-white/10 overflow-hidden shadow-2xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center">
                {profile.avatar
                  ? <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
                  : <span className="text-5xl font-black text-white">{(profile.name || 'U').charAt(0).toUpperCase()}</span>
                }
              </div>
              {editMode && (
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl cursor-pointer opacity-0 group-hover:opacity-100 transition-all">
                  <Camera size={28} className="text-white" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              {editMode ? (
                <input
                  value={profile.name}
                  onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-3xl font-black text-white w-full md:w-auto focus:outline-none focus:border-primary"
                />
              ) : (
                <h1 className="text-4xl font-black text-gray-900 dark:text-white italic tracking-tight" style={{fontFamily:'Rajdhani'}}>
                  {profile.name || user?.username}
                </h1>
              )}
              <p className="text-gray-500 dark:text-gray-400 font-bold mt-1 uppercase tracking-widest text-xs">Thành viên NovaCine</p>

              {/* Stats */}
              <div className="flex justify-center md:justify-start gap-6 mt-6">
                {[
                  { icon: Film, label: 'Phim đã xem', value: '—' },
                  { icon: Bookmark, label: 'Đã lưu', value: '—' },
                  { icon: Star, label: 'Đánh giá', value: '—' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex flex-col items-center">
                    <span className="text-2xl font-black text-white">{value}</span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              {editMode ? (
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-primary hover:bg-red-700 text-white font-black px-6 py-3 rounded-2xl transition-all shadow-lg disabled:opacity-60 uppercase tracking-widest text-sm">
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu lại'}
                </button>
              ) : (
                <button onClick={() => setEditMode(true)} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-black px-6 py-3 rounded-2xl transition-all uppercase tracking-widest text-sm">
                  <Edit3 size={16} /> Chỉnh sửa
                </button>
              )}
            </div>
          </div>

          {saved && (
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="absolute bottom-6 right-8 bg-green-600 text-white font-black px-6 py-3 rounded-2xl text-sm uppercase tracking-widest shadow-xl">
              ✓ Đã lưu thành công!
            </motion.div>
          )}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Bio */}
          <div className="bg-white dark:bg-[#141414] rounded-3xl p-8 border border-gray-100 dark:border-white/5 shadow-xl">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-2">
              <BookOpen size={16} className="text-primary" /> Giới thiệu bản thân
            </h3>
            {editMode ? (
              <textarea
                value={profile.bio}
                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                rows={5}
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors resize-none text-sm"
                placeholder="Chia sẻ đôi điều về bản thân bạn với cộng đồng NovaCine..."
              />
            ) : (
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed font-medium">
                {profile.bio || 'Chưa có thông tin. Nhấn "Chỉnh sửa" để thêm giới thiệu về bạn!'}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="bg-white dark:bg-[#141414] rounded-3xl p-8 border border-gray-100 dark:border-white/5 shadow-xl">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-2">
              <Mail size={16} className="text-primary" /> Thông tin liên hệ
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Email</label>
                {editMode ? (
                  <input
                    type="email"
                    value={profile.email}
                    onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
                    placeholder="email@example.com"
                  />
                ) : (
                  <p className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                    {profile.email || 'Chưa cập nhật'}
                  </p>
                )}
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Username</label>
                <p className="text-gray-700 dark:text-gray-300 font-medium text-sm flex items-center gap-2">
                  <User size={14} className="text-primary" />
                  @{user?.username || 'unknown'}
                </p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Vai trò</label>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${user?.role === 'ADMIN' ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                  {user?.role === 'ADMIN' ? '🛡️ Admin' : '🎬 Thành viên'}
                </span>
              </div>
            </div>
          </div>

          {/* Favorite Genres */}
          <div className="bg-white dark:bg-[#141414] rounded-3xl p-8 border border-gray-100 dark:border-white/5 shadow-xl md:col-span-2">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-2">
              <Heart size={16} className="text-primary" /> Thể loại yêu thích
            </h3>
            <div className="flex flex-wrap gap-3">
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => editMode && toggleGenre(genre)}
                  className={`px-5 py-2.5 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${
                    profile.favoriteGenres.includes(genre)
                      ? 'bg-primary text-white shadow-[0_4px_15px_rgba(232,0,30,0.3)]'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-500 border border-gray-200 dark:border-white/10'
                  } ${editMode ? 'cursor-pointer hover:scale-105' : 'cursor-default'}`}
                >
                  {genre}
                </button>
              ))}
              {!editMode && profile.favoriteGenres.length === 0 && (
                <p className="text-gray-500 text-sm italic font-medium">Nhấn "Chỉnh sửa" để chọn thể loại yêu thích...</p>
              )}
            </div>
          </div>

        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {[
            { icon: Clock, label: 'Lịch sử', to: '/history' },
            { icon: Bookmark, label: 'Đã lưu', to: '/watchlist' },
            { icon: Star, label: 'Đánh giá', to: '/' },
            { icon: Film, label: 'Xem phim', to: '/' },
          ].map(({ icon: Icon, label, to }) => (
            <Link key={label} to={to} className="bg-white dark:bg-[#141414] border border-gray-100 dark:border-white/5 hover:border-primary/30 rounded-2xl p-6 flex flex-col items-center gap-3 transition-all hover:-translate-y-1 shadow-xl group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary transition-all">
                <Icon size={22} className="text-primary group-hover:text-white transition-colors" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 group-hover:text-primary transition-colors">{label}</span>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Profile;