import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../hooks/useWatchlist';

const IMAGE_URL = 'https://img.ophim.live/uploads/movies/';

const Watchlist = () => {
  const { watchlist, removeFromWatchlist } = useWatchlist();

  return (
    <div className="bg-white dark:bg-[#141414] min-h-screen pt-24 pb-12 px-4 md:px-12 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold mb-2 border-l-4 border-[#E8001E] pl-4 uppercase tracking-wider">
        Danh Sách Đã Lưu
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8 pl-5 text-sm">
        {watchlist.length} bộ phim trong danh sách của bạn
      </p>

      {watchlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-24 gap-6">
          <div className="text-8xl opacity-20">🎬</div>
          <p className="text-gray-500 dark:text-gray-400 text-xl text-center">
            Bạn chưa lưu bộ phim nào.
            <br />
            <span className="text-sm">Bấm vào nút <strong>"Lưu Lại"</strong> ở trang chi tiết phim để thêm vào đây.</span>
          </p>
          <Link
            to="/"
            className="mt-4 bg-[#E8001E] hover:bg-red-700 text-gray-900 dark:text-white font-bold py-3 px-8 rounded-md transition-colors shadow-lg"
          >
            Khám Phá Phim
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {watchlist.map((movie) => (
            <div
              key={movie.slug}
              className="relative group flex flex-col gap-2"
            >
              {/* Remove Button */}
              <button
                onClick={() => removeFromWatchlist(movie.slug)}
                className="absolute top-2 right-2 z-20 w-7 h-7 bg-black/70 hover:bg-red-600 text-gray-900 dark:text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg"
                title="Xóa khỏi danh sách"
              >
                ✕
              </button>

              <Link
                to={`/movie/${movie.slug}`}
                className="relative aspect-[2/3] w-full overflow-hidden rounded-xl shadow-md block"
              >
                <img
                  src={
                    movie.thumb_url?.startsWith('http')
                      ? movie.thumb_url
                      : `${IMAGE_URL}${movie.thumb_url}`
                  }
                  alt={movie.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-2 border-white bg-white/20 flex items-center justify-center">
                    <span className="text-gray-900 dark:text-white ml-1 text-lg">▶</span>
                  </div>
                </div>
              </Link>

              <div className="px-1">
                <Link
                  to={`/movie/${movie.slug}`}
                  className="text-sm font-bold truncate block text-gray-900 dark:text-white hover:text-[#E8001E] dark:hover:text-[#E8001E] transition-colors"
                >
                  {movie.name}
                </Link>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {movie.year} · {movie.episode_current || 'Full'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
