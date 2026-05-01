import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Play, X, ChevronDown, Music2, Loader2, Star, Eye } from 'lucide-react';
import axios from 'axios';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

// Fetch phim mới nhất từ OPhim API thực sự
const fetchMoviesForReels = async (page = 1) => {
  const res = await axios.get(`https://ophim1.com/danh-sach/phim-moi-cap-nhat?page=${page}`);
  return res.data?.items || [];
};

// Tạo YouTube search URL từ tên phim
const getYoutubeSearchUrl = (name) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' official trailer')}`;

const ReelCard = ({ movie, isActive, index }) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 900 + 100));
  const [comments] = useState(Math.floor(Math.random() * 50 + 5));
  const [showInfo, setShowInfo] = useState(false);
  const posterUrl = movie.thumb_url?.startsWith('http') ? movie.thumb_url : `${IMAGE_URL}${movie.thumb_url}`;
  const fallbackUrl = movie.poster_url?.startsWith('http') ? movie.poster_url : `${IMAGE_URL}${movie.poster_url}`;

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(p => liked ? p - 1 : p + 1);
  };

  return (
    <div className="relative w-screen h-screen bg-black flex items-center justify-center snap-start overflow-hidden">
      {/* Ảnh nền mờ (blur) */}
      <img
        src={posterUrl}
        onError={(e) => { e.target.src = fallbackUrl; }}
        alt=""
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-30 pointer-events-none select-none"
        loading="lazy"
      />

      {/* Poster chính giữa - chất lượng cao */}
      <div className="relative z-10 h-full flex items-center justify-center w-full">
        <img
          src={posterUrl}
          onError={(e) => { e.target.src = fallbackUrl; }}
          alt={movie.name}
          className="h-full max-h-screen w-auto max-w-full object-contain shadow-[0_40px_80px_rgba(0,0,0,0.9)]"
          loading="lazy"
          style={{ imageRendering: 'high-quality' }}
        />
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90 pointer-events-none z-20" />

      {/* Info panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="absolute bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-2xl rounded-t-4xl p-8 border-t border-white/10"
          >
            <div className="w-10 h-1 bg-white/30 rounded-full mx-auto mb-6" />
            <h3 className="text-white font-black text-2xl italic tracking-tight mb-2" style={{fontFamily:'Rajdhani'}}>{movie.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{movie.origin_name} · {movie.year}</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {(movie.category || []).slice(0,4).map(c => (
                <span key={c.id} className="bg-primary/20 border border-primary/30 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{c.name}</span>
              ))}
            </div>
            <p className="text-gray-300 text-sm leading-relaxed line-clamp-4">{movie.content?.replace(/<[^>]*>/g, '')}</p>
            <a
              href={getYoutubeSearchUrl(movie.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-3 bg-primary hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-sm"
            >
              <Play size={18} className="fill-current" /> Xem Trailer YouTube
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom info bar */}
      <div className="absolute bottom-10 left-4 right-20 z-30 pointer-events-none">
        <div className="flex items-center gap-2 mb-2">
          {movie.quality && (
            <span className="bg-yellow-500 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest">{movie.quality}</span>
          )}
          {movie.lang && (
            <span className="bg-blue-600/80 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest">{movie.lang}</span>
          )}
          {movie.episode_current && (
            <span className="bg-white/10 text-white text-[9px] font-bold px-2 py-0.5 rounded">{movie.episode_current}</span>
          )}
        </div>
        <h3 className="text-white font-black text-xl italic tracking-tight drop-shadow-2xl line-clamp-2 mb-1" style={{fontFamily:'Rajdhani'}}>
          {movie.name}
        </h3>
        <p className="text-white/60 text-xs font-bold uppercase tracking-widest">{movie.origin_name} · {movie.year}</p>
        <div className="flex items-center gap-2 mt-3 pointer-events-auto" onClick={() => setShowInfo(!showInfo)}>
          <Music2 size={14} className="text-primary animate-pulse" />
          <span className="text-white/50 text-[10px] font-bold uppercase tracking-widest">
            {(movie.category || []).map(c => c.name).join(' · ').slice(0, 40)}
          </span>
        </div>
      </div>

      {/* Side actions */}
      <div className="absolute right-4 bottom-24 flex flex-col gap-6 items-center z-30">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-primary shadow-xl mb-2">
          <img src={posterUrl} alt="" className="w-full h-full object-cover" />
        </div>

        {/* Like */}
        <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={handleLike}>
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg border ${liked ? 'bg-red-500 border-red-400' : 'bg-white/10 border-white/10 backdrop-blur-md'}`}>
            <Heart size={26} className={`transition-transform ${liked ? 'fill-white text-white scale-125' : 'text-white'}`} />
          </div>
          <span className="text-white text-[11px] font-black">{likeCount > 999 ? (likeCount/1000).toFixed(1)+'K' : likeCount}</span>
        </div>

        {/* Comment */}
        <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setShowInfo(!showInfo)}>
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-blue-500 transition-all border border-white/10 shadow-lg">
            <MessageCircle size={26} className="text-white" />
          </div>
          <span className="text-white text-[11px] font-black">{comments}K</span>
        </div>

        {/* Share */}
        <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => {
          if (navigator.share) navigator.share({ title: movie.name, url: window.location.href });
        }}>
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-green-500 transition-all border border-white/10 shadow-lg">
            <Share2 size={26} className="text-white" />
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setShowInfo(!showInfo)}>
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border shadow-lg ${showInfo ? 'bg-primary border-primary' : 'bg-white/10 border-white/10 backdrop-blur-md'}`}>
            <Eye size={26} className="text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function NovaReels() {
  const [reels, setReels] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const loaderRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const items = await fetchMoviesForReels(page);
      if (!items || items.length === 0) {
        setHasMore(false);
      } else {
        setReels(prev => [...prev, ...items]);
        setPage(prev => prev + 1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore]);

  useEffect(() => {
    loadMore();
  }, []);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
    const index = Math.round(scrollTop / clientHeight);
    if (index !== activeIndex) setActiveIndex(index);

    // Infinite scroll: load more when near end
    if (scrollHeight - scrollTop - clientHeight < clientHeight * 2) {
      loadMore();
    }
  }, [activeIndex, loadMore]);

  return (
    <div className="fixed inset-0 z-[9999] bg-black w-screen h-screen overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 w-full z-50 flex justify-between items-center px-6 py-6 bg-gradient-to-b from-black/90 to-transparent pointer-events-none">
        <h2 className="text-2xl font-black text-white tracking-[0.3em] uppercase italic pointer-events-auto" style={{fontFamily:'Rajdhani'}}>
          NOVA<span className="text-primary">REELS</span>
        </h2>
        <button
          onClick={() => window.history.back()}
          className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center text-white hover:bg-primary transition-all border border-white/10 group shadow-2xl pointer-events-auto"
        >
          <X size={22} className="group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      {/* Stats */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50 pt-7 pointer-events-none">
        <span className="text-white/30 text-[10px] font-black uppercase tracking-widest">
          {activeIndex + 1} / {reels.length}
        </span>
      </div>

      {/* Scroll container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {reels.map((movie, idx) => (
          <ReelCard key={`${movie._id}-${idx}`} movie={movie} isActive={idx === activeIndex} index={idx} />
        ))}

        {/* Loader */}
        {loading && (
          <div className="w-screen h-screen flex items-center justify-center snap-start bg-black">
            <div className="flex flex-col items-center gap-4">
              <Loader2 size={48} className="text-primary animate-spin" />
              <p className="text-white/50 font-black uppercase tracking-widest text-sm">Đang tải thêm phim...</p>
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 h-0.5 bg-white/5 w-full z-50 pointer-events-none">
        <motion.div
          animate={{ width: reels.length ? `${((activeIndex + 1) / reels.length) * 100}%` : '0%' }}
          className="h-full bg-primary shadow-[0_0_10px_rgba(232,0,30,0.8)]"
        />
      </div>

      {/* Swipe hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center gap-1">
        <ChevronDown size={20} className="text-white/20 animate-bounce" />
      </div>
    </div>
  );
}