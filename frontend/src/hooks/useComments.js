import { useState, useCallback, useEffect } from 'react';
import apiClient from '../api/apiClient';

const useComments = (movieSlug) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`/comments/${movieSlug}`);
      setComments(res.data || []);
    } catch (err) {
      setError(err);
       
      console.error('Error fetching comments:', err);
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [movieSlug]);

  useEffect(() => {
    void fetchComments();
    const interval = setInterval(fetchComments, 30000); // Polling mỗi 30s
    return () => clearInterval(interval);
  }, [fetchComments]);

  const postComment = useCallback(async ({ content, rating }) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.post('/comments', { movieSlug, content, rating });
      setComments((prev) => [res.data, ...prev]);
      return res.data;
    } catch (err) {
      setError(err);
       
      console.error('Error posting comment:', err);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [movieSlug]);

  return {
    comments,
    loading,
    submitting,
    error,
    refetch: fetchComments,
    postComment,
  };
};

export default useComments;
