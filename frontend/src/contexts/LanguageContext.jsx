import React, { createContext, useState, useContext } from 'react';

// Dictionary for translations
const translations = {
  vi: {
    // Navbar
    'nav.home': 'Trang chủ',
    'nav.new': 'Phim Mới',
    'nav.series': 'Phim Bộ',
    'nav.movies': 'Phim Lẻ',
    'nav.anime': 'Anime',
    'nav.search': 'Tìm kiếm...',
    'nav.login': 'Đăng Nhập',
    'nav.logout': 'Đăng xuất',
    'nav.welcome': 'Xin chào',

    // Home
    'home.nowPlaying': 'Đang chiếu • Mới cập nhật',
    'home.newEp': 'Tập Mới',
    'home.playNow': 'Phát ngay',
    'home.info': 'Thông tin khác',
    'home.viewAll': 'Xem tất cả',
    'home.latest': 'Mới Cập Nhật Trên NovaCine',
    'home.trendingSeries': 'Phim Bộ Thịnh Hành',
    'home.action': 'Phim Hành Động Kịch Tính',
    'home.anime': 'Anime Đề Xuất',
    'home.bestMovies': 'Phim Lẻ Đáng Xem Nhất',
    'home.comedy': 'Phim Hài Hước Giải Trí',
    'home.newBadge': 'Mới'
  },
  en: {
    // Navbar
    'nav.home': 'Home',
    'nav.new': 'New Arrivals',
    'nav.series': 'TV Series',
    'nav.movies': 'Movies',
    'nav.anime': 'Anime',
    'nav.search': 'Search...',
    'nav.login': 'Sign In',
    'nav.logout': 'Logout',
    'nav.welcome': 'Hello',

    // Home
    'home.nowPlaying': 'Now Playing • Just Updated',
    'home.newEp': 'New Ep',
    'home.playNow': 'Play Now',
    'home.info': 'More Info',
    'home.viewAll': 'View All',
    'home.latest': 'Latest on NovaCine',
    'home.trendingSeries': 'Trending TV Series',
    'home.action': 'Action Packed Movies',
    'home.anime': 'Recommended Anime',
    'home.bestMovies': 'Must Watch Movies',
    'home.comedy': 'Comedy & Entertainment',
    'home.newBadge': 'New'
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const getInitialLang = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedLang = window.localStorage.getItem('app-lang');
      if (storedLang === 'vi' || storedLang === 'en') {
        return storedLang;
      }
    }
    return 'vi'; // Mặc định Tiếng Việt
  };

  const [lang, setLang] = useState(getInitialLang);

  const toggleLanguage = () => {
    const newLang = lang === 'vi' ? 'en' : 'vi';
    setLang(newLang);
    localStorage.setItem('app-lang', newLang);
  };

  // Hàm dịch tự động
  const t = (key) => {
    return translations[lang][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
