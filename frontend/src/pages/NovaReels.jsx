import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Play, X, ChevronDown, Music2, Loader2, Star, Eye } from 'lucide-react';
import axios from 'axios';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

// Fetch phim mới nhất từ OPhim API
const fetchMoviesForReels = async (page = 1) => {
  try {
    const res = await axios.get(`https://ophim1.com/danh-sach/phim-moi-cap-nhat?page=${page}`, { timeout: 8000 });
    return res.data?.items || [];
  } catch (e) {
    return [];
  }
};

const getYoutubeSearchUrl = (name) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' official trailer')}`;

// Memoized ReelCard to prevent unnecessary re-renders
const ReelCard = memo(({ movie, isActive }) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 900 + 100));
  const [comments] = useState(Math.floor(Math.random() * 50 + 5));
  const [showInfo, setShowInfo] = useState(false);
  
  const posterUrl = movie.thumb_url?.startsWith('http') ? movie.thumb_url : `${IMAGE_URL}${movie.thumb_url}`;
  const fallbackUrl = movie.poster_url?.startsWith('http') ? movie.poster_url : `${IMAGE_URL}${movie.poster_url}`;

  // Only render full UI if active or near active for performance
  if (!isActive && !showInfo) {
    return (
      <div className="relative w-screen h-screen bg-black flex items-center justify-center snap-start overflow-hidden">
        <img src={posterUrl} className="w-full h-full object-cover opacity-20 grayscale" alt="" />
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-black flex items-center justify-center snap-start overflow-hidden">
      <motion.img
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        src={posterUrl}
        onError={(e) => { e.target.src = fallbackUrl; }}
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-3xl pointer-events-none select-none"
      />

      <div className="relative z-10 h-full flex items-center justify-center w-full p-4">
        <motion.img
          layoutId={`reel-${movie._id}`}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={posterUrl}
          onError={(e) => { e.target.src = fallbackUrl; }}
          alt={movie.name}
          className="h-full max-h-[85vh] w-auto max-w-full object-contain shadow-[0_40px_100px_rgba(0,0,0,0.8)] rounded-2xl"
          style={{ imageRendering: 'high-quality' }}
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/95 pointer-events-none z-20" />

      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-3xl rounded-t-[3rem] p-10 border-t border-white/10"
          >
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-8" />
            <h3 className="text-white font-black text-3xl italic tracking-tight mb-3" style={{fontFamily:'Rajdhani'}}>{movie.name}</h3>
            <p className="text-gray-400 text-sm font-bold mb-6">{movie.origin_name} • {movie.year}</p>
            <div className="flex flex-wrap gap-2 mb-8">
              {(movie.category || []).slice(0,4).map(c => (
                <span key={c.id} className="bg-primary/10 border border-primary/20 text-primary text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">{c.name}</span>
              ))}
            </div>
            <p className="text-gray-300 text-base leading-relaxed line-clamp-5 font-medium opacity-80">{movie.content?.replace(/<[^>]*>/g, '') || 'Đang cập nhật nội dung...'}</p>
            <a
              href={getYoutubeSearchUrl(movie.name)}
              target="_blank" rel="noopener noreferrer"
              className="mt-10 flex items-center justify-center gap-3 bg-primary hover:bg-red-700 text-white font-black py-5 rounded-3xl transition-all shadow-xl shadow-primary/20 uppercase tracking-widest text-sm"
            >
              <Play size={20} className="fill-current" /> Xem Trailer Phim
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-10 left-6 right-24 z-30 pointer-events-none">
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest shadow-lg">HOT</span>
          <span className="bg-white/10 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-lg border border-white/10">{movie.year}</span>
        </div>
        <h3 className="text-white font-black text-2xl md:text-3xl italic tracking-tighter drop-shadow-2xl line-clamp-2 mb-2 leading-[0.9]" style={{fontFamily:'Rajdhani'}}>
          {movie.name}
        </h3>
        <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">{movie.origin_name}</p>
      </div>

      <div className="absolute right-6 bottom-28 flex flex-col gap-8 items-center z-30">
        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary shadow-2xl mb-4 transform hover:scale-110 transition-transform cursor-pointer" onClick={() => setShowInfo(true)}>
          <img src={posterUrl} alt="" className="w-full h-full object-cover" />
        </div>

        <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={() => { setLiked(!liked); setLikeCount(p => liked ? p - 1 : p + 1); }}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-2xl border ${liked ? 'bg-primary border-primary scale-110' : 'bg-white/5 border-white/10 backdrop-blur-xl group-hover:bg-white/10'}`}>
            <Heart size={30} className={`transition-all ${liked ? 'fill-white text-white' : 'text-white'}`} />
          </div>
          <span className="text-white text-xs font-black shadow-lg">{likeCount}</span>
        </div>

        <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={() => setShowInfo(!showInfo)}>
          <div className="w-16 h-16 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center group-hover:bg-blue-500/20 transition-all shadow-2xl">
            <MessageCircle size={30} className="text-white" />
          </div>
          <span className="text-white text-xs font-black shadow-lg">{comments}</span>
        </div>

        <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={() => navigator.share && navigator.share({ title: movie.name, url: window.location.href })}>
          <div className="w-16 h-16 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center group-hover:bg-green-500/20 transition-all shadow-2xl">
            <Share2 size={30} className="text-white" />
          </div>
        </div>
      </div>
    </div>
  );
});

export default function NovaReels() {
  const [reels, setReels] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    const items = await fetchMoviesForReels(page);
    if (items.length > 0) {
      setReels(prev => [...prev, ...items]);
      setPage(prev => prev + 1);
    }
    setLoading(false);
  }, [page, loading]);

  useEffect(() => { loadMore(); }, []);

  const handleScroll = useCallback((e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    const index = Math.round(scrollTop / clientHeight);
    if (index !== activeIndex) setActiveIndex(index);
    if (scrollHeight - scrollTop - clientHeight < clientHeight * 3) {
      loadMore();
    }
  }, [activeIndex, loadMore]);

  return (
    <div className="fixed inset-0 z-[9999] bg-black w-screen h-screen overflow-hidden overscroll-none">
      <div className="absolute top-0 w-full z-50 flex justify-between items-center px-8 py-8 bg-gradient-to-b from-black to-transparent pointer-events-none">
        <h2 className="text-3xl font-black text-white tracking-[0.4em] uppercase italic pointer-events-auto" style={{fontFamily:'Rajdhani'}}>
          NOVA<span className="text-primary animate-pulse">REELS</span>
        </h2>
        <button
          onClick={() => window.history.back()}
          className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-2xl flex items-center justify-center text-white hover:bg-primary transition-all border border-white/10 group shadow-2xl pointer-events-auto"
        >
          <X size={24} className="group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {reels.map((movie, idx) => (
          // Virtualization: Chỉ render UI đầy đủ cho slide hiện tại, slide trước và slide sau
          <ReelCard 
            key={`${movie._id}-${idx}`} 
            movie={movie} 
            isActive={Math.abs(idx - activeIndex) <= 1} 
          />
        ))}

        {loading && (
          <div className="w-screen h-screen flex items-center justify-center snap-start bg-black">
            <Loader2 size={40} className="text-primary animate-spin" />
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 h-1 bg-white/5 w-full z-50 pointer-events-none">
        <motion.div
          animate={{ width: reels.length ? `${((activeIndex + 1) / reels.length) * 100}%` : '0%' }}
          className="h-full bg-primary shadow-[0_0_20px_rgba(232,0,30,1)]"
        />
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <ChevronDown size={24} className="text-white/20 animate-bounce" />
      </div>
    </div>
  );
}