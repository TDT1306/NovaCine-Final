import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { searchMovies } from '../../api/ophimClient';
import StreakTracker from '../../features/gamification/StreakTracker';
import XPBar from '../../features/gamification/XPBar';
import SpinWheelModal from '../../features/gamification/SpinWheelModal';
import AccessibilityToggle from '../../features/ux/AccessibilityToggle';
import { Share2, QrCode, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const COUNTRIES = [
  { slug: 'au-my',      label: 'Âu Mỹ',      flag: '🇺🇸' },
  { slug: 'viet-nam',   label: 'Việt Nam',    flag: '🇻🇳' },
  { slug: 'han-quoc',   label: 'Hàn Quốc',   flag: '🇰🇷' },
  { slug: 'trung-quoc', label: 'Trung Quốc',  flag: '🇨🇳' },
  { slug: 'nhat-ban',   label: 'Nhật Bản',   flag: '🇯🇵' },
  { slug: 'thai-lan',   label: 'Thái Lan',   flag: '🇹🇭' },
  { slug: 'anh',        label: 'Anh',         flag: '🇬🇧' },
  { slug: 'phap',       label: 'Pháp',        flag: '🇫🇷' },
  { slug: 'hong-kong',  label: 'Hồng Kông',  flag: '🇭🇰' },
  { slug: 'dai-loan',   label: 'Đài Loan',   flag: '🇹🇼' },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
  const [isMobileCountryOpen, setIsMobileCountryOpen] = useState(false);
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const countryMenuRef = useRef(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt của bạn không hỗ trợ tìm kiếm bằng giọng nói.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'vi-VN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript;
      setSearchQuery(speechResult);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  // Đóng dropdown quốc gia và search khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (countryMenuRef.current && !countryMenuRef.current.contains(e.target)) {
        setIsCountryMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 1) {
        setIsSearching(true);
        try {
          const res = await searchMovies(searchQuery, 5); // Limit 5
          if (res?.data?.items) {
            setSearchResults(res.data.items);
            setShowSearchDropdown(true);
          }
        } catch (error) {
          console.error('Search error', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowSearchDropdown(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  };

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const navItems = [t('nav.home'), 'NovaReels', 'Tin Tức', 'Phim Đang Chiếu', 'Hệ Thống Rạp', t('nav.new'), t('nav.series'), t('nav.movies'), t('nav.anime'), 'Đã Lưu', 'Lịch Sử'];
  const navPaths = ['/', '/reels', '/news', '/phim-dang-chieu', '/he-thong-rap', '/danh-muc/phim-moi-cap-nhat', '/danh-muc/phim-bo', '/danh-muc/phim-le', '/danh-muc/hoat-hinh', '/watchlist', '/history'];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 dark:bg-[#141414]/95 backdrop-blur-md shadow-md' : 'bg-gradient-to-b from-black/80 to-transparent dark:from-black/90'}`}>
      <div className="container mx-auto px-4 py-3 md:py-4 flex justify-between items-center">

        {/* Left: Hamburger & Logo */}
        <div className="flex items-center gap-4 md:gap-6">
          <button
            className="md:hidden text-gray-800 dark:text-white p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Mở menu điều hướng"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>

          <Link to="/" className="flex items-center gap-1 group">
            <span className="text-2xl md:text-3xl font-extrabold text-[#E8001E] tracking-tighter" style={{fontFamily: 'Rajdhani'}}>NOVA</span>
            <span className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tighter transition-colors group-hover:text-gray-600 dark:group-hover:text-gray-300" style={{fontFamily: 'Rajdhani'}}>CINE</span>
          </Link>
        </div>

        {/* Center: Desktop Menu */}
        <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navItems.map((item, index) => (
            <Link
              key={index}
              to={navPaths[index]}
              className="px-3 lg:px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-[#E8001E] dark:hover:text-[#E8001E] hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-all"
            >
              {item}
            </Link>
          ))}

          {/* Dropdown: Quốc Gia */}
          <div className="relative" ref={countryMenuRef}>
            <button
              onClick={() => setIsCountryMenuOpen(!isCountryMenuOpen)}
              className="px-3 lg:px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-[#E8001E] dark:hover:text-[#E8001E] hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-all flex items-center gap-1"
              aria-expanded={isCountryMenuOpen}
              aria-haspopup="true"
            >
              🌍 Quốc Gia
              <svg className={`w-3 h-3 transition-transform duration-200 ${isCountryMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Panel */}
            {isCountryMenuOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-200 dark:border-white/10 py-2 z-50 animate-fade-in">
                <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 border-b border-gray-100 dark:border-white/10 mb-1">
                  Chọn Quốc Gia
                </p>
                <div className="grid grid-cols-2 gap-0.5 px-2 pb-2">
                  {COUNTRIES.map(({ slug, label, flag }) => (
                    <Link
                      key={slug}
                      to={`/quoc-gia/${slug}`}
                      onClick={() => setIsCountryMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-600/10 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <span className="text-base">{flag}</span>
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Search, Theme Toggle, Auth, Share */}
        <div className="flex items-center gap-3 md:gap-4">
          
          {/* Share Button (Public Access) */}
          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:text-primary hover:bg-primary/10 transition-all group relative"
            title="Chia sẻ website"
          >
            <Share2 size={18} />
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[101]">Chia sẻ NovaCine</span>
          </button>
          <div className="relative hidden sm:block" ref={searchRef}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  setShowSearchDropdown(false);
                  navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                }
              }}
              className="flex items-center bg-gray-100 dark:bg-white/10 rounded-full px-3 py-1.5 border border-transparent focus-within:border-[#E8001E]/50 transition-colors"
            >
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                {isSearching ? <span className="animate-spin inline-block w-4 h-4 border-2 border-primary border-t-transparent rounded-full"></span> : '🔍'}
              </span>
              <input
                type="text"
                name="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (searchResults.length > 0) setShowSearchDropdown(true); }}
                placeholder={t('nav.search')}
                aria-label="Tìm kiếm phim"
                className="bg-transparent border-none outline-none text-sm text-gray-800 dark:text-white w-24 lg:w-48 ml-2 placeholder-gray-500 dark:placeholder-gray-400 focus:w-40 lg:focus:w-56 transition-all duration-300"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`ml-1 p-1 rounded-full transition-colors ${isListening ? 'text-red-500 animate-pulse bg-red-500/10' : 'text-gray-500 hover:text-primary hover:bg-primary/10'}`}
                title="Tìm kiếm bằng giọng nói"
              >
                🎤
              </button>
            </form>

            {/* Smart Search Dropdown */}
            {showSearchDropdown && (
              <div className="absolute right-0 top-full mt-2 w-72 lg:w-80 bg-white dark:bg-[#1a1a1a] rounded-xl shadow-2xl border border-gray-200 dark:border-white/10 py-2 z-50 animate-fade-in overflow-hidden">
                <p className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 border-b border-gray-100 dark:border-white/5 mb-1">
                  Kết quả nhanh
                </p>
                {searchResults.length > 0 ? (
                  <div className="flex flex-col max-h-[300px] overflow-y-auto hide-scrollbar">
                    {searchResults.map((movie) => (
                      <Link
                        key={movie.slug}
                        to={`/movie/${movie.slug}`}
                        onClick={() => { setShowSearchDropdown(false); setSearchQuery(''); }}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="w-10 h-14 rounded overflow-hidden flex-shrink-0 relative">
                          <img src={`${IMAGE_URL}${movie.thumb_url}`} alt={movie.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="text-sm font-black text-gray-800 dark:text-white truncate group-hover:text-primary transition-colors">{movie.name}</span>
                          <span className="text-xs text-gray-500 truncate">{movie.origin_name}</span>
                          <span className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5 font-bold">{movie.year}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                    Không tìm thấy phim
                  </div>
                )}
                <div className="border-t border-gray-100 dark:border-white/5 p-2">
                  <Link 
                    to={`/search?q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setShowSearchDropdown(false)}
                    className="block text-center text-xs font-black text-primary hover:text-red-700 uppercase tracking-widest py-2 rounded-lg hover:bg-primary/10 transition-colors"
                  >
                    Xem tất cả kết quả
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Search Icon Mobile */}
          <button className="sm:hidden text-gray-800 dark:text-white p-1" aria-label="Tìm kiếm">🔍</button>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-white/10 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-white/20 transition-colors text-xs font-bold border border-gray-300 dark:border-white/20 shadow-sm"
            title="Đổi ngôn ngữ (VN/EN)"
          >
            {lang === 'vi' ? 'VN' : 'EN'}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
            title="Chuyển chế độ Sáng/Tối"
            aria-label="Chuyển đổi giao diện sáng/tối"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {user && <StreakTracker />}

          {/* Auth */}
          {user ? (
            <div className="flex items-center gap-2 group relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E8001E] to-purple-600 flex items-center justify-center text-gray-900 dark:text-white font-bold text-sm cursor-pointer border-2 border-transparent group-hover:border-white transition-all">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1a1a1a] rounded-lg shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all border border-gray-200 dark:border-white/10">
                <div className="px-4 py-2 border-b border-gray-200 dark:border-white/10 text-sm font-bold text-gray-800 dark:text-white truncate">
                  {t('nav.welcome')}, {user.username}
                  <XPBar />
                </div>
                <Link to="/profile" className="block px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                  {t('nav.profile') || 'Hồ Sơ'}
                </Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                  {t('nav.logout')}
                </button>
              </div>
            </div>
          ) : (
            <Link to="/auth" className="bg-gray-900 dark:bg-[#E8001E] hover:bg-gray-800 dark:hover:bg-red-700 text-gray-900 dark:text-white text-sm font-bold py-1.5 px-4 rounded-full transition-colors shadow-md">
              {t('nav.login')}
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white dark:bg-[#141414] border-t border-gray-200 dark:border-white/10 shadow-xl py-4 px-4 flex flex-col gap-2">
          {navItems.map((item, index) => (
            <Link
              key={index}
              to={navPaths[index]}
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-4 py-3 text-base font-bold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
            >
              {item}
            </Link>
          ))}

          {/* Mobile: Quốc Gia accordion */}
          <div>
            <button
              onClick={() => setIsMobileCountryOpen(!isMobileCountryOpen)}
              className="w-full flex items-center justify-between px-4 py-3 text-base font-bold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
            >
              <span>🌍 Quốc Gia</span>
              <svg className={`w-4 h-4 transition-transform ${isMobileCountryOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isMobileCountryOpen && (
              <div className="grid grid-cols-2 gap-1 px-2 pb-2">
                {COUNTRIES.map(({ slug, label, flag }) => (
                  <Link
                    key={slug}
                    to={`/quoc-gia/${slug}`}
                    onClick={() => { setIsMobileMenuOpen(false); setIsMobileCountryOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-600/10 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <span className="text-base">{flag}</span>
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <SpinWheelModal />
      <AccessibilityToggle />
      {/* Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsShareModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-[2.5rem] p-8 max-w-sm w-full text-center shadow-2xl overflow-hidden"
            >
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
              
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <QrCode size={32} className="text-primary" />
              </div>
              
              <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-2" style={{fontFamily: 'Rajdhani'}}>Chia sẻ NovaCine</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-8">Bạn bè chỉ cần quét mã QR hoặc truy cập link để xem phim ngay không cần đăng nhập!</p>

              <div className="bg-white p-4 rounded-3xl inline-block mb-8 shadow-inner border border-gray-100">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin)}`} 
                  alt="QR Code"
                  className="w-48 h-48"
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-4">
                  <input 
                    readOnly 
                    value={window.location.origin} 
                    className="bg-transparent border-none outline-none text-[10px] font-bold text-gray-600 dark:text-gray-300 flex-1 truncate"
                  />
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.origin);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="p-2 hover:bg-primary/10 rounded-xl transition-colors text-primary"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
                
                <button 
                  onClick={() => setIsShareModalOpen(false)}
                  className="w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-500 hover:text-primary transition-colors"
                >
                  Đóng lại
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
