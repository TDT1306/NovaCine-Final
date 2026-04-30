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
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    try {
      let data = null;

      if (type === 'category') {
        if (slug === 'phim-moi-cap-nhat') {
          data = await getLatestMovies(pageNum);
          setTitle('Phim Mới Cập Nhật');
        } else {
          const res = await getMoviesByCategory(slug, pageNum);
          data = res?.data;
          if (data) setTitle(data.titlePage || 'Danh mục phim');
        }
      } else if (type === 'genre') {
        const res = await getMoviesByGenre(slug, pageNum);
        data = res?.data;
        if (data) setTitle(data.titlePage || 'Thể loại phim');
      } else if (type === 'country') {
        const res = await getMoviesByCountry(slug, pageNum);
        data = res?.data;
        const countryInfo = COUNTRY_LABELS[slug];
        if (countryInfo) {
          setTitle(`${countryInfo.flag} Phim ${countryInfo.label}`);
        } else {
          setTitle(data?.titlePage || 'Phim theo Quốc Gia');
        }
      }

      if (data && data.items) {
        setMovies(data.items);
      } else {
        setMovies([]);
      }
    } catch (err) {
      setError(err);
       
      console.error('Error fetching category data:', err);
    } finally {
      setLoading(false);
    }
  }, [slug, type]);

  useEffect(() => {
    setMovies([]);
    setPage(1);
    void fetchData(1);
  }, [fetchData]);

  const nextPage = () => {
    const next = page + 1;
    setPage(next);
    void fetchData(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevPage = () => {
    if (page > 1) {
      const prev = page - 1;
      setPage(prev);
      void fetchData(prev);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return {
    movies,
    title,
    loading,
    page,
    nextPage,
    prevPage,
    error,
    refetch: fetchData,
  };
};

export default useCategoryData;
