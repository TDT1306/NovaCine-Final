import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, ArrowRight, Bookmark } from 'lucide-react';

const NEWS_DATA = [
  {
    id: 1,
    image: 'https://img.ophim.live/uploads/movies/avengers-endgame-thumb.jpg',
    category: 'Điện Ảnh',
    title: 'Vũ trụ Marvel chính thức công bố kỷ nguyên mới: Liệu Iron Man có trở lại?',
    date: '25/04/2024',
    author: 'Admin Nova',
    excerpt: 'Sau nhiều đồn đoán, Kevin Feige đã lên tiếng về tương lai của các siêu anh hùng đời đầu trong giai đoạn tiếp theo...'
  },
  {
    id: 2,
    image: 'https://img.ophim.live/uploads/movies/joker-thumb.jpg',
    category: 'Review',
    title: 'Review Joker 2: Một bản tình ca điên rồ và ám ảnh vượt mong đợi',
    date: '24/04/2024',
    author: 'CineCritic',
    excerpt: 'Joaquin Phoenix tiếp tục chứng minh đẳng cấp Oscar trong màn kết hợp bùng nổ cùng Lady Gaga...'
  },
  {
    id: 3,
    image: 'https://img.ophim.live/uploads/movies/oppenheimer-thumb.jpg',
    category: 'Sự kiện',
    title: 'Oscar 2024: Oppenheimer thống trị với 7 giải thưởng quan trọng nhất',
    date: '20/04/2024',
    author: 'Nova News',
    excerpt: 'Christopher Nolan cuối cùng cũng đã chạm tay vào tượng vàng danh giá cho Đạo diễn xuất sắc nhất...'
  },
  {
    id: 4,
    image: 'https://img.ophim.live/uploads/movies/dune-2-thumb.jpg',
    category: 'Hậu trường',
    title: 'Dune: Part Two phá kỷ lục doanh thu phòng vé toàn cầu chỉ sau 1 tuần',
    date: '18/04/2024',
    author: 'BoxOffice VN',
    excerpt: 'Sức hút từ hành tinh Arrakis là không thể chối từ khi người hâm mộ đổ xô đến các rạp IMAX...'
  }
];

const NewsCard = ({ item, index }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    transition={{ duration: 0.4 }}
    className="group bg-white dark:bg-[#141414] rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-white/5 hover:border-primary/30 transition-all duration-500 shadow-2xl"
  >
    <div className="relative h-72 overflow-hidden">
      <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
      <div className="absolute top-6 left-6 bg-primary text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
        {item.category}
      </div>
    </div>
    
    <div className="p-10">
      <div className="flex items-center gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">
        <span className="flex items-center gap-1.5"><Calendar size={14} className="text-primary" /> {item.date}</span>
        <span className="flex items-center gap-1.5"><User size={14} className="text-primary" /> {item.author}</span>
      </div>
      
      <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-4 group-hover:text-primary transition-colors leading-tight italic tracking-tighter" style={{fontFamily: 'Rajdhani'}}>
        {item.title}
      </h3>
      
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-8 line-clamp-3 leading-relaxed font-medium">
        {item.excerpt}
      </p>
      
      <button className="flex items-center gap-3 text-primary font-black text-xs uppercase tracking-widest group/more">
        Khám phá chi tiết <ArrowRight size={16} className="group-hover/more:translate-x-2 transition-transform" />
      </button>
    </div>
  </motion.div>
);

export default function NewsSection() {
  const [activeTab, setActiveTab] = useState('Tất cả');
  const categories = ['Tất cả', 'Review', 'Hậu trường', 'Sự kiện'];

  const filteredNews = activeTab === 'Tất cả' 
    ? NEWS_DATA 
    : NEWS_DATA.filter(n => n.category === activeTab);

  return (
    <div className="pt-32 pb-32 px-4 md:px-16 min-h-screen bg-gray-50 dark:bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
               <div className="w-16 h-1 bg-primary rounded-full"></div>
               <span className="text-sm font-black text-primary uppercase tracking-[0.5em]" style={{fontFamily: 'Rajdhani'}}>Cine Magazine</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic leading-none" style={{fontFamily: 'Rajdhani'}}>
              TIN TỨC <span className="text-primary">MỚI NHẤT</span>
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
             {categories.map((tag) => (
               <button 
                key={tag} 
                onClick={() => setActiveTab(tag)}
                className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tag ? 'bg-primary text-white shadow-[0_10px_20px_rgba(232,0,30,0.3)] scale-105' : 'bg-white dark:bg-white/5 text-gray-500 hover:text-white border border-gray-200 dark:border-white/10'}`}
               >
                 {tag}
               </button>
             ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <AnimatePresence mode="popLayout">
            {filteredNews.map((item, index) => (
              <NewsCard key={item.id} item={item} index={index} />
            ))}
          </AnimatePresence>
        </div>

        {filteredNews.length === 0 && (
          <div className="text-center py-40">
            <h2 className="text-3xl font-black text-gray-500 italic uppercase tracking-widest">Đang cập nhật thêm bài viết...</h2>
          </div>
        )}
      </div>
    </div>
  );
}