import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { getMovieDetails, getMoviesByGenre } from '../api/ophimClient';
import { useWatchlist } from '../hooks/useWatchlist';
import CommentSection from '../components/CommentSection';
import apiClient from '../api/apiClient';
import MovieCard from '../components/MovieCard';
import VideoPlayer from '../components/VideoPlayer';
import CinemaChat from '../components/CinemaChat';
import { Helmet } from 'react-helmet-async';
import AISummaryCard from '../features/ai/AISummaryCard';
import MatchScoreIndicator from '../features/ai/MatchScoreIndicator';
import SpotifyEmbed from '../features/media/SpotifyEmbed';
import SubtitleBadges from '../features/media/SubtitleBadges';
import VideoUploader from '../features/media/VideoUploader';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const MovieDetails = () => {
  const { id: slug } = useParams();
  const [movieData, setMovieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState(null);
  const [currentServerIdx, setCurrentServerIdx] = useState(0);
  const [relatedMovies, setRelatedMovies] = useState([]);
  const [savedNotif, setSavedNotif] = useState(null);

  const { toggleWatchlist, isInWatchlist } = useWatchlist();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const username = user?.username || 'Khách';
  const avatar = user?.avatar || '';

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        setError(null);
        setRelatedMovies([]);
        setCurrentServerIdx(0);
        const data = await getMovieDetails(slug);
        if (data && data.status) {
          setMovieData(data);
          if (data.episodes?.[0]?.server_data?.length > 0) {
            setCurrentEpisode(data.episodes[0].server_data[0]);
          }
          const firstGenre = data.movie?.category?.[0]?.slug;
          if (firstGenre) {
            const related = await getMoviesByGenre(firstGenre, 1);
            setRelatedMovies((related?.data?.items || []).filter(m => m.slug !== slug).slice(0, 12));
          }
        } else {
          setError('Không tìm thấy bộ phim này trên hệ thống.');
        }
      } catch {
        setError('Có lỗi xảy ra khi tải dữ liệu phim.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [slug]);

  const handleToggleWatchlist = () => {
    if (!movieData?.movie) return;
    const movie = movieData.movie;
    const wasAdded = toggleWatchlist({
      slug: movie.slug,
      name: movie.name,
      thumb_url: movie.thumb_url,
      year: movie.year,
      episode_current: movie.episode_current,
    });
    setSavedNotif(wasAdded ? 'added' : 'removed');
    setTimeout(() => setSavedNotif(null), 2500);
  };

  useEffect(() => {
    if (isPlaying && movieData?.movie) {
      apiClient.post('/history', {
        movieSlug: movieData.movie.slug,
        movieName: movieData.movie.name,
        thumbUrl: movieData.movie.thumb_url,
        genres: movieData.movie.category?.map(c => c.slug) || []
      }).catch(() => {});
    }
  }, [isPlaying, movieData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] pt-24 px-4 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10">
          <div className="w-full md:w-80 h-[450px] skeleton rounded-2xl"></div>
          <div className="flex-1 space-y-6">
            <div className="h-12 skeleton w-3/4 rounded-xl"></div>
            <div className="h-6 skeleton w-1/2 rounded-lg"></div>
            <div className="h-24 skeleton w-full rounded-xl"></div>
            <div className="flex gap-4">
              <div className="h-12 skeleton w-40 rounded-lg"></div>
              <div className="h-12 skeleton w-40 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !movieData?.movie) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
        <div className="text-8xl mb-4">🎬</div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 uppercase tracking-tighter" style={{fontFamily: 'Rajdhani'}}>{error || 'Hết phim rồi anh ơi!'}</h2>
        <Link to="/" className="bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-black py-3 px-10 rounded-lg transition-all uppercase text-sm tracking-widest">
          Quay lại Trang Chủ
        </Link>
      </div>
    );
  }

  const movie = movieData.movie;
  const episodesList = movieData.episodes?.[currentServerIdx]?.server_data || [];
  const saved = isInWatchlist(movie.slug);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen text-gray-900 dark:text-white pb-20">
      <Helmet>
        <title>{`${movie.name} - NovaCine`}</title>
        <meta name="description" content={movie.content?.replace(/<[^>]*>?/gm, '').substring(0, 150)} />
        <meta property="og:title" content={`${movie.name} - NovaCine`} />
        <meta property="og:description" content={movie.content?.replace(/<[^>]*>?/gm, '').substring(0, 150)} />
        <meta property="og:image" content={movie.thumb_url} />
        <meta property="og:type" content="video.movie" />
      </Helmet>
      {/* Toast */}
      {savedNotif && (
        <div className={`fixed top-24 right-6 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl font-black text-xs uppercase tracking-widest animate-slide-up border ${savedNotif === 'added' ? 'bg-green-600/90 border-green-400' : 'bg-gray-800/90 border-white/20'}`}>
          {savedNotif === 'added' ? '✅ Đã lưu vào bộ sưu tập' : '🗑️ Đã xóa khỏi bộ sưu tập'}
        </div>
      )}

      {/* Backdrop Section */}
      <div className="relative h-[60vh] md:h-[80vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <img src={movie.thumb_url} alt="" className="w-full h-full object-cover object-top opacity-30 scale-105 blur-sm" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-transparent to-[#0a0a0a]"></div>
        </div>
      </div>

      {/* Content Section */}
      <div className="relative -mt-64 md:-mt-80 px-4 md:px-16 max-w-7xl mx-auto z-10">
        <div className="flex flex-col md:flex-row gap-10">
          {/* Poster */}
          <div className="w-full md:w-80 flex-shrink-0">
            <div className="relative poster-aspect rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(232,0,30,0.2)] border border-gray-200 dark:border-white/10 group">
              <img src={movie.thumb_url} alt={movie.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <MatchScoreIndicator />
              {!isPlaying && (
                <button onClick={() => { setIsPlaying(true); setCurrentEpisode(episodesList[0]); }}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-all">
                  <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-2xl shadow-primary/50 animate-pulse">
                    <svg className="w-8 h-8 text-gray-900 dark:text-white fill-current ml-2" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-4">
            <div className="flex flex-wrap gap-3 mb-6">
              {movie.category?.map(c => (
                <span key={c.id} className="px-4 py-1.5 rounded-full bg-gray-200 dark:bg-white/10 border border-gray-200 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-300">
                  {c.name}
                </span>
              ))}
            </div>

            <h1 className="text-4xl md:text-7xl font-black mb-4 uppercase tracking-tighter leading-none" style={{fontFamily: 'Rajdhani'}}>
              {movie.name}
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-8 font-medium italic opacity-80">{movie.origin_name} ({movie.year})</p>

            <div className="flex flex-wrap items-center gap-6 mb-10 pb-8 border-b border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-primary font-black text-3xl">★</span>
                <span className="text-2xl font-black">8.9</span>
              </div>
              <div className="h-8 w-px bg-gray-200 dark:bg-white/10"></div>
              <div className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">
                {movie.time} • {movie.episode_current}
              </div>
              <SubtitleBadges />
            </div>

            <div className="prose prose-invert max-w-none mb-10">
              <div className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg" 
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(movie.content) }} />
              <AISummaryCard />
            </div>

            {/* Social Sharing & Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-6 p-6 glass-panel rounded-3xl border border-gray-100 dark:border-white/5 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleToggleWatchlist}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${saved ? 'bg-primary text-gray-900 dark:text-white shadow-lg shadow-primary/30' : 'bg-gray-100 dark:bg-white/5 text-gray-500 hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  {saved ? '❤️ Đã Lưu' : '🤍 Lưu Phim'}
                </button>
                <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-500 hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white font-black text-[10px] uppercase tracking-widest transition-all">
                  📥 Tải Về
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest italic">Lan tỏa đam mê:</span>
                <div className="flex gap-2">
                  <button onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`)} className="w-9 h-9 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] hover:bg-[#1877F2] hover:text-gray-900 dark:hover:text-white transition-all transform hover:-translate-y-1">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Đã sao chép link phim cho anh rồi ạ! 🍿'); }} className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-gray-900 dark:hover:text-white transition-all transform hover:-translate-y-1">
                    <span className="text-base">🔗</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Episode Selection */}
      <div className="mt-24 px-4 md:px-16 max-w-7xl mx-auto">
        {episodesList.length > 1 && (
          <div className="bg-gray-100 dark:bg-white/5 p-6 md:p-10 rounded-3xl border border-gray-100 dark:border-white/5 shadow-2xl">
            <h3 className="text-2xl font-black mb-10 uppercase tracking-widest flex items-center gap-4" style={{fontFamily: 'Rajdhani'}}>
              <span className="w-3 h-3 rounded-full bg-primary animate-pulse"></span> Chọn Tập Phim
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-12 gap-3">
              {episodesList.map((ep, idx) => (
                <button key={idx} onClick={() => { setCurrentEpisode(ep); setIsPlaying(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`aspect-square rounded-xl text-xs font-black transition-all border ${currentEpisode?.name === ep.name ? 'bg-primary border-primary text-gray-900 dark:text-white shadow-xl shadow-primary/30 scale-105' : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white'}`}>
                  {ep.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related Movies */}
      <div className="mt-24 px-4 md:px-16 max-w-7xl mx-auto">
        <h3 className="text-2xl md:text-4xl font-black mb-10 uppercase tracking-tighter italic" style={{fontFamily: 'Rajdhani'}}>
          <span className="text-primary">/</span> Có Thể Anh Sẽ Thích
        </h3>
        <div className="flex overflow-x-auto gap-4 md:gap-6 pb-6 hide-scrollbar">
          {relatedMovies.length > 0 ? (
            relatedMovies.map(m => <MovieCard key={m._id || m.slug} movie={m} />)
          ) : (
            [...Array(6)].map((_, i) => <MovieCard key={i} loading={true} />)
          )}
        </div>
      </div>

      {/* Comment Section */}
      <div className="px-4 md:px-16 max-w-7xl mx-auto mt-20">
        <VideoUploader />
        <CommentSection movieSlug={slug} />
        <SpotifyEmbed />
      </div>

      {/* Cinema Live Chat */}
      <CinemaChat 
        movieSlug={slug} 
        username={username} 
        avatar={avatar} 
      />

      {/* VIDEO MODAL */}
      {isPlaying && currentEpisode?.link_embed && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'black', display: 'flex', flexDirection: 'column', width: '100vw', height: '100dvh', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', background: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)', pointerEvents: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', pointerEvents: 'auto' }}>
              <h3 style={{ fontFamily: 'Rajdhani', color: 'white', fontWeight: 900, fontSize: 'clamp(14px, 2vw, 22px)', textTransform: 'uppercase', letterSpacing: '-0.03em', margin: 0 }}>
                {movie.name}
              </h3>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#e8001e', textTransform: 'uppercase', letterSpacing: '0.12em' }}>{currentEpisode.name}</span>
            </div>
            <button onClick={() => setIsPlaying(false)} style={{ pointerEvents: 'auto', width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background='#e8001e'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.12)'}>
              ✕
            </button>
          </div>
          <div style={{ flex: 1, minHeight: 0, width: '100%', position: 'relative', background: 'black' }}>
            {currentEpisode.link_m3u8 ? (
              <VideoPlayer
                url={currentEpisode.link_m3u8}
                poster={movie.thumb_url}
                onProgress={(time) => {
                  localStorage.setItem(`watch_pos_${slug}`, time);
                }}
                initialTime={parseFloat(localStorage.getItem(`watch_pos_${slug}`)) || 0}
              />
            ) : (
              <iframe
                src={currentEpisode.link_embed}
                style={{ width: '100%', height: '100%', border: 'none', display: 'block', background: 'black' }}
                allowFullScreen
                title="Movie Player"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
