import React, { useState, useRef, memo } from 'react';
import { Link } from 'react-router-dom';
import { getMovieDetails } from '../api/ophimClient';

const MovieCard = memo(({ movie, loading: isSkeleton = false, rank }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [trailerId, setTrailerId] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const hoverTimeout = useRef(null);
  const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

  const handleMouseEnter = () => {
    if (isSkeleton) return;
    hoverTimeout.current = setTimeout(async () => {
      setShowPreview(true);
      if (!trailerId) {
        try {
          const details = await getMovieDetails(movie.slug);
          if (details?.movie?.trailer_url) {
            const id = details.movie.trailer_url.split('v=')[1]?.split('&')[0] || 
                       details.movie.trailer_url.split('/').pop();
            setTrailerId(id);
          }
        } catch (e) { console.error(e); }
      }
    }, 800);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowPreview(false);
  };

  if (isSkeleton) {
    return (
      <div className="flex-none w-[160px] sm:w-[180px] md:w-[200px] flex flex-col gap-3">
        <div className="poster-aspect skeleton rounded-xl"></div>
        <div className="h-4 skeleton w-3/4 rounded mx-1"></div>
        <div className="h-3 skeleton w-1/2 rounded mx-1"></div>
      </div>
    );
  }

  return (
    <Link
      to={`/movie/${movie.slug}`}
      className="group relative flex-none w-[160px] sm:w-[180px] md:w-[200px] flex flex-col gap-2 transition-all duration-500 hover:-translate-y-2 focus:outline-none focus:ring-2 focus:ring-primary rounded-xl z-0 hover:z-50"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`Xem phim ${movie.name}`}
    >
      {/* Rank Number (Background) */}
      {rank && (
        <div className="absolute -left-4 -bottom-4 z-0 pointer-events-none select-none">
          <span className="text-stroke-huge opacity-40 italic">{rank}</span>
        </div>
      )}

      <div className="relative poster-aspect shadow-lg dark:shadow-[0_8px_25px_rgba(0,0,0,0.5)] border border-gray-100 dark:border-white/5 group-hover:border-primary/50 transition-all duration-500 bg-gray-100 dark:bg-white/5 overflow-hidden">
        <img
          src={`${IMAGE_URL}${movie.thumb_url || movie.poster}`}
          alt={movie.name}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-1000 ${imageLoaded ? 'opacity-100' : 'opacity-0'} ${showPreview && trailerId ? 'scale-110 blur-sm brightness-50' : 'scale-100 group-hover:scale-110'}`}
          loading="lazy"
        />

        {/* Trailer Preview */}
        {showPreview && trailerId && (
          <div className="absolute inset-0 z-10 animate-fade-in bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=${trailerId}&rel=0`}
              className="w-full h-full object-cover pointer-events-none scale-105"
              title="Trailer Preview"
              frameBorder="0"
              allow="autoplay; encrypted-media"
            ></iframe>
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent"></div>
          </div>
        )}

        {/* Play Button Overlay */}
        <div className={`absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[1px] ${showPreview ? 'hidden' : ''}`}>
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center transform scale-50 group-hover:scale-100 transition-all duration-500 shadow-[0_0_20px_rgba(232,0,30,0.6)]">
            <span className="text-gray-900 dark:text-white ml-1 text-xl">▶</span>
          </div>
        </div>
        
        {/* Episode/Quality Badge */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-20">
           {movie.episode_current && (
              <span className="bg-black/70 backdrop-blur-md text-gray-900 dark:text-white text-[9px] font-black px-2 py-0.5 rounded border border-gray-200 dark:border-white/10 uppercase tracking-widest">
                {movie.episode_current}
              </span>
           )}
           <span className="bg-primary/90 text-gray-900 dark:text-white text-[9px] font-black px-2 py-0.5 rounded shadow-lg uppercase tracking-widest w-fit">
              {movie.lang || movie.quality || 'HD'}
           </span>
        </div>
      </div>

      <div className="flex flex-col mt-1 px-1">
        <h3 className="text-sm font-black truncate text-gray-900 dark:text-white group-hover:text-primary transition-colors leading-tight" style={{fontFamily: 'Rajdhani'}}>
          {movie.name}
        </h3>
        <div className="text-[10px] text-gray-500 dark:text-gray-400 flex justify-between mt-1 items-center font-bold uppercase tracking-wider">
          <span>{movie.year}</span>
          <span className="text-primary flex items-center gap-1">★ 9.0</span>
        </div>
      </div>
    </Link>
  );
});

MovieCard.displayName = 'MovieCard';

export default MovieCard;
