import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, Film, Star, TrendingUp, Headphones, Shield, FileText, HelpCircle, ChevronRight } from 'lucide-react';

// Social icons as inline SVG (lucide-react không có các icon mạng xã hội)
const FacebookIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
const YoutubeIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
const InstagramIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
const XIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;

const FOOTER_LINKS = {
  'Khám Phá': [
    { label: 'Phim Mới Cập Nhật', to: '/danh-muc/phim-moi-cap-nhat' },
    { label: 'Phim Lẻ', to: '/danh-muc/phim-le' },
    { label: 'Phim Bộ', to: '/danh-muc/phim-bo' },
    { label: 'Hoạt Hình', to: '/danh-muc/hoat-hinh' },
    { label: 'NovaReels', to: '/reels' },
    { label: 'Tin Tức Điện Ảnh', to: '/news' },
  ],
  'Thể Loại': [
    { label: 'Hành Động', to: '/the-loai/hanh-dong' },
    { label: 'Tình Cảm', to: '/the-loai/tinh-cam' },
    { label: 'Hài Hước', to: '/the-loai/hai-huoc' },
    { label: 'Kinh Dị', to: '/the-loai/kinh-di' },
    { label: 'Khoa Học Viễn Tưởng', to: '/the-loai/khoa-hoc-vien-tuong' },
    { label: 'Tâm Lý', to: '/the-loai/tam-ly' },
  ],
  'Quốc Gia': [
    { label: '🇰🇷 Hàn Quốc', to: '/quoc-gia/han-quoc' },
    { label: '🇺🇸 Âu Mỹ', to: '/quoc-gia/au-my' },
    { label: '🇨🇳 Trung Quốc', to: '/quoc-gia/trung-quoc' },
    { label: '🇯🇵 Nhật Bản', to: '/quoc-gia/nhat-ban' },
    { label: '🇻🇳 Việt Nam', to: '/quoc-gia/viet-nam' },
    { label: '🇹🇭 Thái Lan', to: '/quoc-gia/thai-lan' },
  ],
  'Hỗ Trợ': [
    { label: 'Điều khoản sử dụng', to: '#', icon: FileText },
    { label: 'Chính sách bảo mật', to: '#', icon: Shield },
    { label: 'Trung tâm trợ giúp', to: '#', icon: HelpCircle },
    { label: 'Liên hệ quảng cáo', to: '#', icon: Mail },
    { label: 'Báo lỗi nội dung', to: '#', icon: Film },
    { label: 'Tuyển dụng', to: '#', icon: Star },
  ],
};

const STATS = [
  { label: 'Bộ Phim', value: '35,000+', icon: Film },
  { label: 'Thể Loại', value: '50+', icon: TrendingUp },
  { label: 'Chất Lượng', value: 'Full HD', icon: Star },
  { label: 'Hỗ Trợ 24/7', value: 'Live Chat', icon: Headphones },
];

const SOCIALS = [
  { icon: FacebookIcon, label: 'Facebook', color: 'hover:bg-blue-600', href: 'https://facebook.com' },
  { icon: YoutubeIcon, label: 'YouTube', color: 'hover:bg-red-600', href: 'https://youtube.com' },
  { icon: InstagramIcon, label: 'Instagram', color: 'hover:bg-pink-600', href: 'https://instagram.com' },
  { icon: XIcon, label: 'Twitter / X', color: 'hover:bg-gray-700', href: 'https://x.com' },
];

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 4000);
    setEmail('');
  };

  return (
    <footer className="bg-gray-100 dark:bg-[#0d0d0d] border-t border-gray-200 dark:border-white/5 mt-20">
      {/* Stats bar */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="max-w-screen-xl mx-auto px-4 md:px-16 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                <Icon size={20} className="text-primary" />
              </div>
              <div>
                <div className="text-xl font-black text-gray-900 dark:text-white" style={{fontFamily:'Rajdhani'}}>{value}</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-screen-xl mx-auto px-4 md:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-8">

          {/* Brand column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Link to="/" className="flex items-center gap-1 w-fit">
              <span className="text-4xl font-black text-primary tracking-tighter" style={{fontFamily:'Rajdhani'}}>NOVA</span>
              <span className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter" style={{fontFamily:'Rajdhani'}}>CINE</span>
            </Link>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium max-w-xs">
              Nền tảng xem phim trực tuyến hàng đầu Việt Nam. Trải nghiệm điện ảnh đỉnh cao với kho phim hơn <span className="text-primary font-black">35,000+ bộ</span> luôn cập nhật mới nhất.
            </p>

            {/* Contact info */}
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-3">
                <MapPin size={15} className="text-primary flex-shrink-0" />
                <span>Hà Nội & TP. Hồ Chí Minh, Việt Nam</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={15} className="text-primary flex-shrink-0" />
                <a href="tel:19001234" className="hover:text-primary transition-colors">1900 1234 (Hotline miễn phí)</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={15} className="text-primary flex-shrink-0" />
                <a href="mailto:support@novacine.vn" className="hover:text-primary transition-colors">support@novacine.vn</a>
              </div>
            </div>

            {/* Social */}
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4">Theo Dõi Chúng Tôi</p>
              <div className="flex gap-3">
                {SOCIALS.map(({ icon: Icon, label, color, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    className={`w-10 h-10 rounded-xl bg-gray-200 dark:bg-white/5 border border-gray-300 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-white transition-all ${color} hover:scale-110 hover:border-transparent`}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title} className="flex flex-col gap-5">
              <h4 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-[0.3em] border-b border-gray-200 dark:border-white/10 pb-3">
                {title}
              </h4>
              <ul className="space-y-2.5">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary transition-colors flex items-center gap-2 group font-medium"
                    >
                      <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-primary" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-16 bg-gradient-to-r from-primary/10 via-purple-900/10 to-transparent border border-primary/20 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-60 h-60 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-2" style={{fontFamily:'Rajdhani'}}>
              Đăng Ký Nhận <span className="text-primary">Thông Báo Phim Mới</span>
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Nhận thông báo ngay khi có phim mới, ưu đãi độc quyền và nội dung hot nhất.</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-3 w-full md:w-auto flex-shrink-0">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của anh..."
              className="flex-1 md:w-64 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-3.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            />
            <button
              type="submit"
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${subscribed ? 'bg-green-600 text-white' : 'bg-primary hover:bg-red-700 text-white shadow-[0_8px_20px_rgba(232,0,30,0.3)]'}`}
            >
              {subscribed ? '✓ Đã đăng ký!' : <><Send size={16} /> Đăng ký</>}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 dark:border-white/5">
        <div className="max-w-screen-xl mx-auto px-4 md:px-16 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
            © {new Date().getFullYear()} NovaCine Studio. Tất cả quyền được bảo lưu.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Hệ thống hoạt động bình thường
            </span>
            <span className="text-gray-300 dark:text-gray-700">|</span>
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
              Phiên bản 3.0.0
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
