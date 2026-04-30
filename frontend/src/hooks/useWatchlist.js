import { useState, useCallback } from 'react';

const WATCHLIST_KEY = 'novacine_watchlist';

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const stored = localStorage.getItem(WATCHLIST_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const addToWatchlist = useCallback((movie) => {
    setWatchlist((prev) => {
      const exists = prev.some((m) => m.slug === movie.slug);
      if (exists) return prev;
      const updated = [movie, ...prev];
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFromWatchlist = useCallback((slug) => {
    setWatchlist((prev) => {
      const updated = prev.filter((m) => m.slug !== slug);
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isInWatchlist = useCallback(
    (slug) => watchlist.some((m) => m.slug === slug),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (movie) => {
      if (isInWatchlist(movie.slug)) {
        removeFromWatchlist(movie.slug);
        return false;
      } else {
        addToWatchlist(movie);
        return true;
      }
    },
    [isInWatchlist, addToWatchlist, removeFromWatchlist]
  );

  return { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist, toggleWatchlist };
};
