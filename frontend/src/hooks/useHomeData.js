import { useState, useCallback, useEffect } from 'react';
import { getLatestMovies, getMoviesByCategory, getMoviesByGenre } from '../api/ophimClient';
import apiClient from '../api/apiClient';

const useHomeData = (onNotify) => {
  const [loading, setLoading] = useState(true);
  const [heroMovies, setHeroMovies] = useState([]);
  const [moviesData, setMoviesData] = useState({
    latest: [],
    phimLe: [],
    phimBo: [],
    hanhDong: [],
    hoatHinh: [],
    haiHuoc: [],
  });
  const [aiMovies, setAiMovies] = useState([]);
  const [rankingData, setRankingData] = useState([]);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [latest, le, bo, action, anime, comedy] = await Promise.all([
        getLatestMovies(1),
        getMoviesByCategory('phim-le', 1),
        getMoviesByCategory('phim-bo', 1),
        getMoviesByGenre('hanh-dong', 1),
        getMoviesByCategory('hoat-hinh', 1),
        getMoviesByGenre('hai-huoc', 1),
      ]);

      if (latest?.items) {
        setHeroMovies(latest.items.slice(0, 5));
      }

      setMoviesData({
        latest: latest?.items || [],
        phimLe: le?.data?.items || [],
        phimBo: bo?.data?.items || [],
        hanhDong: action?.data?.items || [],
        hoatHinh: anime?.data?.items || [],
        haiHuoc: comedy?.data?.items || [],
      });

      // AI recommendations (uses internal api)
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const aiRes = await apiClient.get('/ai/recommendations');
          if (Array.isArray(aiRes.data) && aiRes.data.length > 0) {
            setAiMovies(aiRes.data.slice(0, 10));
          }
        }
      } catch {
        // non-fatal
        console.error('AI Fetch error: (suppressed)');
      }

      // Ranking
      try {
        const rankRes = await apiClient.get('/ai/top-rated');
        if (Array.isArray(rankRes.data) && rankRes.data.length > 0) {
          setRankingData(rankRes.data);
        } else {
          setRankingData(latest?.items?.slice(0, 5).map((m, i) => ({ ...m, avgRating: 9.5 - i * 0.2 })) || []);
        }
      } catch {
        console.error('Ranking Fetch error: (suppressed)');
      }

      if (onNotify && latest?.items?.[0]) {
        try {
          onNotify(`Phim mới: ${latest.items[0].name} vừa được cập nhật!`, 'success');
        } catch {
          // ignore notify errors
        }
      }
    } catch (err) {
      setError(err);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void fetchAllData();
  }, [fetchAllData]);

  return {
    loading,
    heroMovies,
    moviesData,
    aiMovies,
    rankingData,
    error,
    reload: fetchAllData,
  };
};

export default useHomeData;
