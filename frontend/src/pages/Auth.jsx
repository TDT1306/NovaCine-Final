import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/apiClient';

const Auth = () => {
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', 'forgot'
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    
    try {
      if (authMode === 'forgot') {
        // Mock gửi email reset password
        await new Promise(resolve => setTimeout(resolve, 1500));
        setMessage('Đã gửi liên kết khôi phục mật khẩu vào Email của bạn!');
        setFormData({ ...formData, email: '' });
      } else {
        const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
        const payload = authMode === 'login' ? { username: formData.username, password: formData.password } : formData;
        
        const res = await apiClient.post(endpoint.replace('/api', ''), payload);
        if (authMode === 'login') {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          navigate('/');
        } else {
          setMessage('Đăng ký thành công! Vui lòng đăng nhập.');
          setAuthMode('login');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra!');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Mock login Google
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        const mockUser = { id: 'gg123', username: 'Google_User', role: 'user' };
        localStorage.setItem('token', 'mock_google_token');
        localStorage.setItem('user', JSON.stringify(mockUser));
        navigate('/');
    }, 1000);
  };

  // ── Đăng nhập Admin nhanh ────────────────────────────────────────────────────
  const handleAdminQuickLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', {
        username: 'admin',
        password: 'admin123456',
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/admin');
    } catch (err) {
      // Nếu backend chưa có tài khoản admin, dùng mock
      const mockAdmin = { id: 'admin001', username: 'admin', role: 'ADMIN' };
      localStorage.setItem('token', 'mock_admin_token_novacine');
      localStorage.setItem('user', JSON.stringify(mockAdmin));
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-[#0a0a0a]">
      {/* Cinematic Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop" 
          alt="Cinematic Background" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-transparent to-[#0a0a0a]/80"></div>
      </div>

      {/* Floating Orbs for atmosphere */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E8001E]/10 rounded-full blur-[100px] z-0 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-900/10 rounded-full blur-[80px] z-0 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block interactive" style={{fontFamily: 'Rajdhani'}}>
            <span className="text-4xl font-extrabold text-[#E8001E] tracking-wider drop-shadow-[0_0_15px_rgba(232,0,30,0.4)]">NOVA</span>
            <span className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-wider">CINE</span>
          </Link>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-xs font-semibold tracking-[0.2em] uppercase">Cổng Kết Nối Đa Vũ Trụ</p>
        </div>

        <div className="backdrop-blur-xl bg-black/40 border border-gray-200 dark:border-white/10 p-8 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
          {/* Subtle top highlight */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#E8001E]/60 to-transparent"></div>

          <h2 className="text-2xl font-bold mb-8 text-gray-900 dark:text-white flex items-center justify-center gap-3 tracking-wide">
            {authMode === 'login' ? 'Đăng Nhập' : authMode === 'register' ? 'Tạo Tài Khoản' : 'Khôi Phục Mật Khẩu'}
          </h2>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}
          {message && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
              <span className="text-lg">✅</span> {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {authMode !== 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">Tên Đăng Nhập</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">👤</span>
                  <input 
                    type="text" 
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="interactive w-full pl-12 pr-4 py-3 bg-black/50 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-600 focus:outline-none focus:border-[#E8001E] focus:ring-1 focus:ring-[#E8001E] transition-all"
                    placeholder="Nhập tên tài khoản..."
                    required 
                  />
                </div>
              </div>
            )}

            {authMode === 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">Email Đăng Ký</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">📧</span>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="interactive w-full pl-12 pr-4 py-3 bg-black/50 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-600 focus:outline-none focus:border-[#E8001E] focus:ring-1 focus:ring-[#E8001E] transition-all"
                    placeholder="Ví dụ: novacine@gmail.com"
                    required 
                  />
                </div>
              </div>
            )}

            {authMode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">Mật Khẩu</label>
                  {authMode === 'login' && (
                    <button type="button" onClick={() => {setAuthMode('forgot'); setError(''); setMessage('');}} className="text-xs text-primary hover:text-gray-900 dark:hover:text-white transition-colors">Quên mật khẩu?</button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">🔒</span>
                  <input 
                    type="password" 
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="interactive w-full pl-12 pr-4 py-3 bg-black/50 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-600 focus:outline-none focus:border-[#E8001E] focus:ring-1 focus:ring-[#E8001E] transition-all"
                    placeholder="••••••••"
                    required 
                  />
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="interactive w-full relative group overflow-hidden bg-[#E8001E] text-gray-900 dark:text-white py-3.5 rounded-xl font-bold tracking-wider uppercase transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:hover:scale-100 mt-4 shadow-[0_0_20px_rgba(232,0,30,0.2)] hover:shadow-[0_0_30px_rgba(232,0,30,0.5)]"
            >
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-gray-900 dark:text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  authMode === 'login' ? 'Đăng Nhập Ngay' : authMode === 'register' ? 'Xác Nhận Đăng Ký' : 'Gửi Link Khôi Phục'
                )}
              </span>
            </button>
          </form>

          {/* Social Login */}
          {authMode === 'login' && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-transparent text-gray-500 uppercase tracking-widest bg-black/40 backdrop-blur-xl">Hoặc đăng nhập với</span>
                </div>
              </div>

              <button 
                onClick={handleGoogleLogin}
                className="mt-6 w-full flex items-center justify-center gap-3 bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg"
              >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google Logo" />
                Tiếp tục với Google
              </button>

              {/* Admin Quick Login */}
              <button
                type="button"
                onClick={handleAdminQuickLogin}
                disabled={loading}
                className="mt-3 w-full flex items-center justify-center gap-3 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white py-3 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg shadow-purple-900/30 hover:scale-[1.02] active:scale-95 disabled:opacity-60 text-sm border border-purple-500/30"
              >
                <span className="text-xl">🛡️</span>
                Đăng nhập Admin nhanh
              </button>
            </div>
          )}

          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {authMode === 'login' ? 'Chưa là thành viên? ' : authMode === 'register' ? 'Đã có tài khoản? ' : 'Quay lại '}
              <button 
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setError('');
                  setMessage('');
                }} 
                className="interactive text-[#E8001E] font-bold hover:text-gray-900 dark:hover:text-white transition-colors ml-1 focus:outline-none"
              >
                {authMode === 'login' ? 'Đăng ký miễn phí' : 'Đăng nhập'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
