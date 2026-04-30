import React, { useState, useEffect } from 'react';
import { getLatestMovies } from '../api/ophimClient';
import MovieCard from '../components/MovieCard';
import { useLanguage } from '../contexts/LanguageContext';

const NowPlayingPage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  useLanguage();
  const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

  useEffect(() => {
    const fetchNowPlaying = async () => {
      setLoading(true);
      try {
        const data = await getLatestMovies(1);
        if (data?.items) {
          setMovies(data.items);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchNowPlaying();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const featured = movies[0];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-20 pb-12">
      {/* Cinematic Hero */}
      {featured && (
        <section className="relative w-full h-[50vh] md:h-[70vh] mb-12 overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={`${IMAGE_URL}${featured.thumb_url}`} 
              alt={featured.name}
              className="w-full h-full object-cover opacity-50 dark:opacity-30 scale-105 animate-slow-zoom"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-[#0a0a0a] via-transparent to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50 dark:from-[#0a0a0a] via-transparent to-transparent"></div>
          </div>
          
          <div className="relative z-10 h-full flex flex-col justify-end px-4 md:px-12 pb-12 max-w-5xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
              <span className="text-primary font-bold tracking-widest text-sm uppercase">Phim Mới Phát Hành</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase italic" style={{fontFamily: 'Rajdhani'}}>{featured.name}</h1>
            <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300 mb-8 font-bold">
              <span className="bg-primary text-gray-900 dark:text-white px-3 py-1 rounded">HOT</span>
              <span>{featured.year}</span>
              <span>•</span>
              <span className="text-orange-500">★ 9.5</span>
            </div>
            <div className="flex gap-4">
              <button className="bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-bold py-4 px-10 rounded-full transition-all hover:scale-105 shadow-xl shadow-red-900/20">
                XEM NGAY
              </button>
              <div className="flex flex-col justify-center">
                <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Cập nhật lúc</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-200">Hôm nay, {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Grid List */}
      <div className="px-4 md:px-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
            Danh Sách <span className="text-primary">Mới Cập Nhật</span>
          </h2>
          <div className="h-[2px] flex-grow mx-8 bg-gray-200 dark:bg-white/10 hidden md:block"></div>
          <div className="text-gray-500 font-bold text-sm">{movies.length} PHIM</div>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 md:gap-8">
          {movies.map(movie => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NowPlayingPage;
