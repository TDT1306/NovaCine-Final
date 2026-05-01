import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import MovieCard from '../components/MovieCard';
import { useNotification } from '../contexts/NotificationContext';
import { Helmet } from 'react-helmet-async';
import useHomeData from '../hooks/useHomeData';
import MoodSelectorModal from '../features/ai/MoodSelectorModal';
import TimeBasedSection from '../features/ai/TimeBasedSection';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const MovieCarousel = ({ title, movies, loading, link = '#' }) => {
  const { t } = useLanguage();
  
  if (!loading && (!movies || movies.length === 0)) return null;

  return (
    <section className="py-8 px-4 md:px-12">
      <div className="flex justify-between items-end mb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-primary rounded-full"></div>
            <h2 className="text-xl md:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>{title}</h2>
          </div>
          <div className="h-0.5 w-12 bg-primary/30 rounded-full ml-3"></div>
        </div>
        <Link to={link} className="text-primary hover:text-red-700 transition-all text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full border border-primary/20 hover:bg-primary/10">
          {t('home.viewAll')}
        </Link>
      </div>
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 md:gap-6 pb-6 hide-scrollbar">
        {loading ? (
          [...Array(6)].map((_, i) => <MovieCard key={i} loading={true} />)
        ) : (
          movies.map((movie) => (
            <MovieCard key={movie._id || movie.slug} movie={movie} />
          ))
        )}
      </div>
    </section>
  );
};

const Home = () => {
  const { t } = useLanguage();
  const { addNotification } = useNotification();
  const { loading, heroMovies, moviesData, aiMovies, rankingData } = useHomeData(addNotification);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);

  useEffect(() => {
    if (!loading && heroMovies?.length > 0) {
      const interval = setInterval(() => {
        setActiveHeroIdx((prev) => (prev + 1) % heroMovies.length);
      }, 8000);
      return () => clearInterval(interval);
    }
  }, [loading, heroMovies]);

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-[#0a0a0a] transition-colors duration-500">
      <Helmet>
        <title>NovaCine - Thế Giới Điện Ảnh Cinematic</title>
        <meta name="description" content="Trải nghiệm xem phim chất lượng cao với giao diện cinematic tuyệt đẹp tại NovaCine." />
        <meta property="og:title" content="NovaCine - Thế Giới Điện Ảnh Cinematic" />
        <meta property="og:description" content="Trải nghiệm xem phim chất lượng cao với giao diện cinematic tuyệt đẹp tại NovaCine." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/pwa-512x512.png" />
      </Helmet>
      
      {/* Hero Section Carousel */}
      <section className="relative w-full h-[70vh] md:h-[90vh] flex items-center overflow-hidden pt-16">
        {loading ? (
          <div className="absolute inset-0 skeleton"></div>
        ) : heroMovies && heroMovies.length > 0 && (
          <>
            {/* Background Images with Crossfade */}
            {heroMovies.map((movie, idx) => (
              <div 
                key={movie.slug} 
                className={`absolute inset-0 z-0 transition-opacity duration-1000 ${idx === activeHeroIdx ? 'opacity-80 dark:opacity-40' : 'opacity-0'}`}
              >
                  <img 
                      src={`${IMAGE_URL}${movie.thumb_url}`} 
                      alt="" 
                      className={`w-full h-full object-cover object-top ${idx === activeHeroIdx ? 'animate-slow-zoom' : ''}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-50 via-gray-50/80 dark:from-[#0a0a0a] dark:via-[#0a0a0a]/90 to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-transparent dark:from-[#0a0a0a] dark:via-transparent to-transparent"></div>
              </div>
            ))}
            
            <div className="hero-bg-grid"></div>
            <div className="hero-jp-text">ノバシネ</div>

            <div className="relative z-10 px-4 md:px-12 w-full max-w-5xl">
              {heroMovies.map((movie, idx) => (
                idx === activeHeroIdx && (
                  <div key={movie.slug} className="animate-text-cinematic">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                      <span className="text-xs md:text-sm font-black text-primary tracking-[0.3em] uppercase" style={{fontFamily: 'Rajdhani'}}>
                        {t('home.nowPlaying')} • 0{idx + 1}
                      </span>
                    </div>
                    <h1 className="text-5xl md:text-8xl font-black text-gray-900 dark:text-white mb-4 leading-[0.9] tracking-tighter uppercase" style={{fontFamily: 'Rajdhani'}}>
                      {movie.name}
                    </h1>
                    
                    <div className="flex flex-wrap items-center gap-3 mb-8 text-[11px] md:text-sm font-bold uppercase tracking-widest">
                      <span className="text-gray-900 dark:text-white bg-primary px-3 py-1.5 rounded shadow-lg shadow-primary/20">★ 9.1</span>
                      <span className="text-gray-900 dark:text-white bg-black/5 dark:bg-white/10 px-3 py-1.5 rounded backdrop-blur-md border border-black/5 dark:border-white/10">{movie.year}</span>
                      <span className="text-gray-900 dark:text-white bg-black/5 dark:bg-white/10 px-3 py-1.5 rounded backdrop-blur-md border border-black/5 dark:border-white/10">{movie.quality}</span>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-sm md:text-lg mb-8 line-clamp-2 leading-relaxed max-w-2xl font-medium dark:font-light">
                      <span dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(movie.content || '') }}></span>
                    </p>

                    <div className="flex flex-row gap-4">
                      <Link to={`/movie/${movie.slug}`} className="bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-black py-4 px-8 md:px-12 rounded-lg flex items-center justify-center gap-3 transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-primary/30 uppercase tracking-widest text-xs md:text-sm">
                        <span className="text-lg">▶</span> {t('home.playNow')}
                      </Link>
                      <button className="hidden sm:flex bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-xl text-gray-900 dark:text-white font-black py-4 px-10 rounded-lg items-center justify-center gap-3 transition-all border border-black/10 dark:border-white/10 uppercase tracking-widest text-xs">
                        <span className="text-lg">ⓘ</span> {t('home.info')}
                      </button>
                    </div>
                  </div>
                )
              ))}

              {/* Thumbnails Navigation */}
              <div className="absolute top-1/2 -right-4 md:right-0 transform -translate-y-1/2 flex flex-col gap-4 z-30">
                {heroMovies.map((movie, idx) => (
                  <button 
                    key={movie.slug}
                    onClick={() => setActiveHeroIdx(idx)}
                    className={`w-12 h-18 md:w-16 md:h-24 rounded-lg overflow-hidden border-2 transition-all duration-300 ${idx === activeHeroIdx ? 'hero-thumb-active scale-110' : 'border-white/20 opacity-40 hover:opacity-100'}`}
                  >
                    <img src={`${IMAGE_URL}${movie.thumb_url}`} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Content Layers */}
      <div className="relative z-20 -mt-10">
        <MovieCarousel title="✨ Gợi ý cho bạn" movies={aiMovies} loading={loading} />
        <TimeBasedSection />
        <MovieCarousel title={t('home.latest')} movies={moviesData?.latest} loading={loading} link="/danh-muc/phim-moi-cap-nhat" />

        {/* Scrolling Ribbon 1 */}
        <div className="relative py-12 overflow-hidden">
          <div className="py-4 transform -rotate-1 bg-gradient-to-r from-primary to-red-700 shadow-2xl z-20">
            <div className="flex animate-scroll-left whitespace-nowrap">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i} className="mx-8 text-gray-900 dark:text-white font-black text-2xl uppercase tracking-[0.3em]" style={{fontFamily: 'Rajdhani'}}>
                  CHÀO MỪNG ĐẾN VỚI NOVACINE • XEM LÀ MÊ • ĐỈNH CAO GIẢI TRÍ • 
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Top Ranking Section Improved */}
        {!loading && rankingData && rankingData.length > 0 && (
          <section className="py-20 px-4 md:px-12 bg-gradient-to-b from-transparent via-primary/5 to-transparent my-10 overflow-hidden">
             <div className="flex flex-col gap-1 mb-12">
                <h2 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white italic uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>
                  <span className="text-primary">/</span> TOP RATING <span className="text-primary">WEEKLY</span>
                </h2>
                <div className="h-1 w-32 bg-primary rounded-full"></div>
             </div>
             <div className="flex overflow-x-auto snap-x snap-mandatory gap-10 md:gap-16 pb-12 hide-scrollbar pl-4">
               {rankingData.slice(0, 5).map((m, i) => (
                 <MovieCard key={i} movie={{
                   slug: m.slug || m._id,
                   name: m.name || m.movieName || m._id,
                   thumb_url: m.thumb_url || m.thumbUrl,
                   year: m.year || '2024'
                 }} rank={i + 1} />
               ))}
             </div>
          </section>
        )}

        <MovieCarousel title={t('home.trendingSeries')} movies={moviesData?.phimBo} loading={loading} link="/danh-muc/phim-bo" />
        
        {/* Scrolling Ribbon 2 */}
        <div className="relative py-16 overflow-hidden">
          <div className="py-4 transform rotate-1 bg-gray-100 dark:bg-white/5 border-y border-gray-200 dark:border-white/10">
            <div className="flex animate-scroll-right whitespace-nowrap">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i} className="mx-8 text-gray-900 dark:text-white/10 font-black text-5xl uppercase tracking-[0.5em]" style={{fontFamily: 'Rajdhani'}}>
                  NOVA CINE • CINEMATIC EXPERIENCE • NO LIMITS • 
                </span>
              ))}
            </div>
          </div>
        </div>

        <MovieCarousel title={t('home.action')} movies={moviesData?.hanhDong} loading={loading} link="/the-loai/hanh-dong" />
        <MovieCarousel title={t('home.bestMovies')} movies={moviesData?.phimLe} loading={loading} link="/danh-muc/phim-le" />
        <MovieCarousel title={t('home.anime')} movies={moviesData?.hoatHinh} loading={loading} link="/danh-muc/hoat-hinh" />
        <MovieCarousel title={t('home.comedy')} movies={moviesData?.haiHuoc} loading={loading} link="/the-loai/hai-huoc" />
      </div>
      <MoodSelectorModal />
    </div>
  );
};

export default Home;
