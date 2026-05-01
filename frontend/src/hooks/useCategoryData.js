import { useState, useCallback, useEffect } from 'react';
import { getMoviesByCategory, getMoviesByGenre, getMoviesByCountry, getLatestMovies } from '../api/ophimClient';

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

const useCategoryData = (type, slug) => {
  const [movies, setMovies] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (pageNum = 1, append = false) => {
    if (!append) setLoading(true);
    setError(null);
    try {
      let data = null;

      if (type === 'category') {
        if (slug === 'phim-moi-cap-nhat') {
          data = await getLatestMovies(pageNum);
          if (!append) setTitle('Phim Mới Cập Nhật');
        } else {
          const res = await getMoviesByCategory(slug, pageNum);
          data = res?.data;
          if (data && !append) setTitle(data.titlePage || 'Danh mục phim');
        }
      } else if (type === 'genre') {
        const res = await getMoviesByGenre(slug, pageNum);
        data = res?.data;
        if (data && !append) setTitle(data.titlePage || 'Thể loại phim');
      } else if (type === 'country') {
        const res = await getMoviesByCountry(slug, pageNum);
        data = res?.data;
        const countryInfo = COUNTRY_LABELS[slug];
        if (countryInfo && !append) {
          setTitle(`${countryInfo.flag} Phim ${countryInfo.label}`);
        } else if (data && !append) {
          setTitle(data?.titlePage || 'Phim theo Quốc Gia');
        }
      }

      if (data && data.items) {
        if (append) {
          setMovies(prev => [...prev, ...data.items]);
        } else {
          setMovies(data.items);
        }
        setHasMore(data.items.length > 0 && pageNum < 10); // Assume max 10 pages
      } else {
        if (!append) setMovies([]);
        setHasMore(false);
      }
    } catch (err) {
      setError(err);
      console.error('Error fetching category data:', err);
    } finally {
      if (!append) setLoading(false);
    }
  }, [slug, type]);

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
    void fetchData(1, false);
  }, [fetchData]);

  const nextPage = async () => {
    const next = page + 1;
    setPage(next);
    await fetchData(next, true);
  };

  return {
    movies,
    title,
    loading,
    page,
    hasMore,
    nextPage,
    error,
    refetch: fetchData,
  };
};

export default useCategoryData;
