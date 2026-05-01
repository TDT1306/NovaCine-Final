import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const useRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/watch/recommendations');
      setRecommendations(res.data?.data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const trackMovieWatch = async (movieId, movieData, duration, rating, completed) => {
    try {
      await apiClient.post(`/watch/${movieId}/track`, {
        movieData,
        duration,
        rating,
        completed
      });
    } catch (err) {
      console.error('Error tracking movie:', err);
    }
  };

  const getWatchHistory = async (page = 1) => {
    try {
      const res = await apiClient.get(`/watch/history?page=${page}`);
      return res.data;
    } catch (err) {
      console.error('Error fetching watch history:', err);
      return null;
    }
  };

  const getWatchStats = async () => {
    try {
      const res = await apiClient.get('/watch/stats');
      return res.data?.data;
    } catch (err) {
      console.error('Error fetching watch stats:', err);
      return null;
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  return {
    recommendations,
    loading,
    error,
    fetchRecommendations,
    trackMovieWatch,
    getWatchHistory,
    getWatchStats
  };
};

export default useRecommendations;