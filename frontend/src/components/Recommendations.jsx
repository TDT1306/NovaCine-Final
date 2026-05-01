import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useRecommendations from '../hooks/useRecommendations';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const Recommendations = () => {
  const { recommendations, loading } = useRecommendations();
  const [displayCount, setDisplayCount] = useState(6);

  useEffect(() => {
    const handleScroll = () => {
      if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
        setDisplayCount(prev => prev + 6);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="py-12 px-4 md:px-12">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Gợi Ý Cho Bạn</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md aspect-[2/3]"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <div className="py-12 px-4 md:px-12">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Gợi Ý Cho Bạn</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {recommendations.slice(0, displayCount).map((movie, idx) => (
          <motion.div
            key={movie._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          >
            <Link
              to={`/movie/${movie.slug}`}
              className="relative group transition-transform duration-300 hover:scale-105 block"
            >
              <img
                src={`${IMAGE_URL}${movie.thumb_url}`}
                alt={movie.name}
                className="rounded-md w-full h-auto shadow-lg aspect-[2/3] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-80 transition-all duration-300 rounded-md flex flex-col justify-between p-3 opacity-0 group-hover:opacity-100">
                <div className="text-right">
                  <span className="inline-block bg-red-600 text-white text-xs px-2 py-1 rounded">
                    {movie.year}
                  </span>
                </div>
                <div>
                  <h3 className="text-white text-sm font-bold line-clamp-2">{movie.name}</h3>
                  <p className="text-gray-300 text-xs mt-1 line-clamp-1">{movie.genre?.join(', ')}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;