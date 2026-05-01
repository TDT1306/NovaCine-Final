import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchMovies, getMoviesByGenre, getMoviesByCategory } from '../api/ophimClient';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    genre: '',
    year: '',
    country: ''
  });

  useEffect(() => {
    if (!query && !filters.genre && !filters.year && !filters.country) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        let data;
        if (filters.genre) {
          data = await getMoviesByGenre(filters.genre, 1);
        } else if (filters.country) {
          data = await getMoviesByCategory(filters.country, 1);
        } else if (filters.year) {
          // Assume year filter uses search or custom API
          data = await searchMovies(query);
        } else {
          data = await searchMovies(query);
        }
        
        if (data && data.data && data.data.items) {
          let filteredMovies = data.data.items;
          
          // Apply additional filters
          if (filters.year) {
            filteredMovies = filteredMovies.filter(m => m.year === filters.year);
          }
          if (filters.genre && !filters.genre.includes('all')) {
            filteredMovies = filteredMovies.filter(m => m.genre && m.genre.includes(filters.genre));
          }
          
          setMovies(filteredMovies);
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
  }, [query, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="bg-white dark:bg-[#141414] min-h-screen pt-24 pb-12 px-4 md:px-12 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold mb-8">
        Kết quả tìm kiếm cho: <span className="text-red-500">"{query}"</span>
      </h1>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-4">
        <select 
          value={filters.genre} 
          onChange={(e) => handleFilterChange('genre', e.target.value)}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
        >
          <option value="">Tất cả thể loại</option>
          <option value="hanh-dong">Hành Động</option>
          <option value="hai-huoc">Hài Hước</option>
          <option value="kinh-di">Kinh Dị</option>
          <option value="tinh-cam">Tình Cảm</option>
        </select>
        
        <select 
          value={filters.year} 
          onChange={(e) => handleFilterChange('year', e.target.value)}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
        >
          <option value="">Tất cả năm</option>
          {Array.from({length: 10}, (_, i) => 2026 - i).map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        
        <select 
          value={filters.country} 
          onChange={(e) => handleFilterChange('country', e.target.value)}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
        >
          <option value="">Tất cả quốc gia</option>
          <option value="trung-quoc">Trung Quốc</option>
          <option value="han-quoc">Hàn Quốc</option>
          <option value="nhat-ban">Nhật Bản</option>
          <option value="my">Mỹ</option>
        </select>
      </div>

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
