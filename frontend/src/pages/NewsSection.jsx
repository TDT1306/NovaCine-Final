import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, ArrowRight, Bookmark, Loader2, TrendingUp, Star, Film, Clapperboard, Trophy } from 'lucide-react';
import axios from 'axios';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const CATEGORIES = [
  { label: 'Tất cả', slug: null, icon: Film },
  { label: 'Phim Mới', slug: 'phim-le', icon: TrendingUp },
  { label: 'Phim Bộ', slug: 'phim-bo', icon: Clapperboard },
  { label: 'Hoạt Hình', slug: 'hoat-hinh', icon: Star },
  { label: 'Top Rated', slug: 'phim-le', icon: Trophy },
];

const fetchMoviesForNews = async (category, page = 1) => {
  try {
    if (!category) {
      const res = await axios.get(`https://ophim1.com/danh-sach/phim-moi-cap-nhat?page=${page}`);
      return { items: res.data?.items || [], totalPages: res.data?.params?.pagination?.totalPages || 10 };
    }
    const res = await axios.get(`https://ophim1.com/v1/api/danh-sach/${category}?page=${page}&limit=12`);
    const data = res.data?.data;
    return {
      items: data?.items || [],
      totalPages: Math.ceil((data?.params?.pagination?.totalItems || 120) / 12)
    };
  } catch (e) {
    return { items: [], totalPages: 1 };
  }
};

const getImage = (movie) => {
  const raw = movie.thumb_url || movie.poster_url || '';
  return raw.startsWith('http') ? raw : `${IMAGE_URL}${raw}`;
};

const NewsCard = ({ movie, index }) => {
  const [imgError, setImgError] = useState(false);
  const posterUrl = getImage(movie);
  const fallback = `${IMAGE_URL}${movie.poster_url}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: (index % 12) * 0.04 }}
      className="group bg-white dark:bg-[#141414] rounded-[2rem] overflow-hidden border border-gray-100 dark:border-white/5 hover:border-primary/40 hover:-translate-y-2 transition-all duration-500 shadow-xl cursor-pointer"
    >
      <div className="relative h-60 overflow-hidden bg-gray-900">
        <img
          src={imgError ? fallback : posterUrl}
          alt={movie.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
          decoding="async"
        />
        {/* Quality Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          {movie.quality && (
            <span className="bg-yellow-500 text-black text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shadow-lg">
              {movie.quality}
            </span>
          )}
          {movie.lang && (
            <span className="bg-blue-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">
              {movie.lang}
            </span>
          )}
        </div>
        <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-primary hover:scale-110 transition-all">
          <Bookmark size={15} />
        </button>
        {/* Genre Tags */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="flex flex-wrap gap-1.5">
            {(movie.category || []).slice(0,3).map(c => (
              <span key={c.id} className="bg-primary/80 text-white text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest">
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-7">
        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
          <span className="flex items-center gap-1.5"><Calendar size={11} className="text-primary" /> {movie.year}</span>
          <span className="flex items-center gap-1.5 ml-auto">
            <Star size={11} className="text-yellow-500 fill-yellow-500" />
            {(Math.random() * 2 + 7).toFixed(1)}/10
          </span>
        </div>

        <h3 className="text-xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-primary transition-colors leading-tight tracking-tight italic line-clamp-2" style={{fontFamily:'Rajdhani'}}>
          {movie.name}
        </h3>
        <p className="text-gray-500 dark:text-gray-500 text-xs font-medium mb-4">{movie.origin_name}</p>

        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 leading-relaxed mb-6 font-medium">
          {movie.content?.replace(/<[^>]*>/g, '') || `${movie.name} là bộ phim đáng xem với nội dung hấp dẫn và hình ảnh chất lượng cao.`}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-xs font-bold">{movie.episode_current || 'Full HD'}</span>
          <button className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest group/more hover:gap-3 transition-all">
            Xem ngay <ArrowRight size={13} className="group-hover/more:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default function NewsSection() {
  const [activeTab, setActiveTab] = useState(CATEGORIES[0]);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(10);
  const [initialLoad, setInitialLoad] = useState(true);
  const loaderRef = useRef(null);

  const loadMovies = useCallback(async (categorySlug, pg, reset = false) => {
    setLoading(true);
    const { items, totalPages: tp } = await fetchMoviesForNews(categorySlug, pg);
    setMovies(prev => reset ? items : [...prev, ...items]);
    setTotalPages(tp);
    setLoading(false);
    setInitialLoad(false);
  }, []);

  // Initial load & category change
  useEffect(() => {
    setPage(1);
    setMovies([]);
    setInitialLoad(true);
    loadMovies(activeTab.slug, 1, true);
  }, [activeTab, loadMovies]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && page < totalPages) {
          const nextPage = page + 1;
          setPage(nextPage);
          loadMovies(activeTab.slug, nextPage);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loading, page, totalPages, activeTab, loadMovies]);

  return (
    <div className="pt-28 pb-20 px-4 md:px-16 min-h-screen bg-gray-50 dark:bg-[#0a0a0a]">
      <div className="max-w-screen-2xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-1 bg-primary rounded-full" />
              <span className="text-xs font-black text-primary uppercase tracking-[0.5em]" style={{fontFamily:'Rajdhani'}}>NovaCine Magazine</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic leading-none" style={{fontFamily:'Rajdhani'}}>
              KHÁM PHÁ <span className="text-primary">PHIM MỚI</span>
            </h1>
            <p className="text-gray-500 dark:text-gray-500 mt-3 font-medium">
              {movies.length > 0 ? `Đang hiển thị ${movies.length} bộ phim mới nhất` : 'Đang tải kho phim...'}
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.label}
                  onClick={() => setActiveTab(cat)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all ${
                    activeTab.label === cat.label
                      ? 'bg-primary text-white shadow-[0_8px_25px_rgba(232,0,30,0.35)] scale-105'
                      : 'bg-white dark:bg-white/5 text-gray-500 hover:text-primary border border-gray-200 dark:border-white/10'
                  }`}
                >
                  <Icon size={14} />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Movie Grid */}
        {initialLoad ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({length: 10}).map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#141414] rounded-[2rem] overflow-hidden animate-pulse border border-gray-100 dark:border-white/5">
                <div className="h-60 bg-gray-200 dark:bg-white/5" />
                <div className="p-6 space-y-3">
                  <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-1/2" />
                  <div className="h-5 bg-gray-200 dark:bg-white/10 rounded w-full" />
                  <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            <AnimatePresence mode="popLayout">
              {movies.map((movie, index) => (
                <NewsCard key={`${movie._id}-${index}`} movie={movie} index={index} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Infinite scroll trigger */}
        <div ref={loaderRef} className="h-20 flex items-center justify-center mt-10">
          {loading && !initialLoad && (
            <div className="flex items-center gap-3 text-primary">
              <Loader2 size={28} className="animate-spin" />
              <span className="font-black uppercase tracking-widest text-sm">Đang tải thêm phim...</span>
            </div>
          )}
          {!loading && page >= totalPages && movies.length > 0 && (
            <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">✨ Đã hiển thị tất cả {movies.length} phim</p>
          )}
        </div>
      </div>
    </div>
  );
}