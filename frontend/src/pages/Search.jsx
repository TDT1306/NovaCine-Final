import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchMovies } from '../api/ophimClient';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await searchMovies(query);
        if (data && data.data && data.data.items) {
          setMovies(data.data.items);
        } else {
          setMovies([]);
        }
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <div className="bg-white dark:bg-[#141414] min-h-screen pt-24 pb-12 px-4 md:px-12 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold mb-8">
        Kết quả tìm kiếm cho: <span className="text-red-500">"{query}"</span>
      </h1>

      {loading ? (
        <div className="text-center mt-20">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-red-600 mx-auto"></div>
        </div>
      ) : movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {movies.map((movie) => (
            <Link 
              to={`/movie/${movie.slug}`} 
              key={movie._id}
              className="relative group transition-transform duration-300 hover:scale-105 z-10"
            >
              <img 
                src={`${IMAGE_URL}${movie.thumb_url}`} 
                alt={movie.name} 
                className="rounded-md w-full h-auto shadow-lg aspect-[2/3] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-80 transition-all duration-300 rounded-md flex flex-col justify-end p-3 opacity-0 group-hover:opacity-100">
                <h3 className="text-gray-900 dark:text-white text-sm font-bold line-clamp-2">{movie.name}</h3>
                <p className="text-gray-300 text-xs mt-1">{movie.year}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center mt-20 text-gray-600 dark:text-gray-400 text-xl">
          Rất tiếc, không tìm thấy bộ phim nào trùng khớp.
        </div>
      )}
    </div>
  );
};

export default Search;
