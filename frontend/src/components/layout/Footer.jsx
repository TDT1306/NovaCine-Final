import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-50 dark:bg-[#0a0a0a] border-t border-gray-100 dark:border-white/5 py-12 px-4 md:px-16 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col gap-2 items-center md:items-start">
          <Link to="/" className="flex items-center gap-1">
            <span className="text-3xl font-black text-primary tracking-tighter" style={{fontFamily: 'Rajdhani'}}>NOVA</span>
            <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter" style={{fontFamily: 'Rajdhani'}}>CINE</span>
          </Link>
          <p className="text-xs font-bold text-gray-600 uppercase tracking-widest">Trải nghiệm điện ảnh đỉnh cao</p>
        </div>

        <div className="flex gap-8 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-400">
          <Link to="#" className="hover:text-primary transition-colors">Điều khoản</Link>
          <Link to="#" className="hover:text-primary transition-colors">Bảo mật</Link>
          <Link to="#" className="hover:text-primary transition-colors">Liên hệ</Link>
        </div>

        <div className="text-[10px] font-bold text-gray-700 uppercase tracking-widest">
          &copy; {new Date().getFullYear()} NOVACINE STUDIO. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
