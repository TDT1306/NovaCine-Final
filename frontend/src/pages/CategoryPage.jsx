import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useCategoryData from '../hooks/useCategoryData';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

// Map slug → tên hiển thị + emoji cờ
const COUNTRY_LABELS = {
  'au-my':      { label: 'Âu Mỹ',      flag: '🇺🇸' },
  'viet-nam':   { label: 'Việt Nam',    flag: '🇻🇳' },
  'trung-quoc': { label: 'Trung Quốc',  flag: '🇨🇳' },
  'han-quoc':   { label: 'Hàn Quốc',   flag: '🇰🇷' },
  'nhat-ban':   { label: 'Nhật Bản',   flag: '🇯🇵' },
  'thai-lan':   { label: 'Thái Lan',   flag: '🇹🇭' },
  'anh':        { label: 'Anh',         flag: '🇬🇧' },
  'phap':       { label: 'Pháp',        flag: '🇫🇷' },
  'hong-kong':  { label: 'Hồng Kông',  flag: '🇭🇰' },
  'dai-loan':   { label: 'Đài Loan',   flag: '🇹🇼' },
};

const CountryQuickLinks = ({ slug }) => (
  <div className="flex flex-wrap gap-2 mb-8">
    {Object.entries(COUNTRY_LABELS).map(([countrySlug, { label, flag }]) => (
      <Link
        key={countrySlug}
        to={`/quoc-gia/${countrySlug}`}
        className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${
          slug === countrySlug
            ? 'bg-red-600 text-gray-900 dark:text-white border-red-600 shadow-lg shadow-red-600/30'
            : 'bg-gray-100 dark:bg-white/5 text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 hover:border-white/20'
        }`}
      >
        {flag} {label}
      </Link>
    ))}
  </div>
);

const CategoryPage = ({ type }) => {
  const { slug } = useParams();
  const { movies, title, loading, page, nextPage, hasMore } = useCategoryData(type, slug);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !isLoadingMore) {
          setIsLoadingMore(true);
          nextPage().finally(() => setIsLoadingMore(false));
        }
      },
      { threshold: 1.0 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, isLoadingMore, nextPage]);


  return (
    <div className="bg-white dark:bg-[#141414] min-h-screen pt-24 pb-12 px-4 md:px-12 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold mb-4 border-l-4 border-red-600 pl-4 uppercase tracking-wider">
        {title}{' '}
        <span className="text-sm font-normal text-gray-500 normal-case ml-4">
          Trang {page}
        </span>
      </h1>

      {/* Quick links chỉ hiển thị khi đang ở trang quốc gia */}
      {type === 'country' && <CountryQuickLinks />}

      {loading && movies.length === 0 ? (
        <div className="text-center mt-20">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm">Đang tải phim...</p>
        </div>
      ) : movies.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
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
                  <p className="text-gray-300 text-xs mt-1">
                    {movie.year} • {movie.episode_current || 'Full'}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Load More Trigger */}
          {hasMore && (
            <div ref={loadMoreRef} className="flex justify-center mt-12">
              {isLoadingMore ? (
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-red-600"></div>
              ) : (
                <p className="text-gray-500 text-sm">Cuộn để tải thêm...</p>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-center mt-20 text-gray-600 dark:text-gray-400 text-xl">
          Đang cập nhật phim cho danh mục này.
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
