import axios from 'axios';

const ophimClient = axios.create({
  baseURL: 'https://ophim1.com',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10s timeout to prevent hanging
});

// ⚡ In-memory Cache System
// Giúp app phản hồi ngay lập tức khi quay lại các trang đã xem
const apiCache = new Map();
const CACHE_TIME = 5 * 60 * 1000; // Cache trong 5 phút

const getFromCache = (key) => {
  const cached = apiCache.get(key);
  if (cached && (Date.now() - cached.timestamp < CACHE_TIME)) {
    return cached.data;
  }
  return null;
};

const setToCache = (key, data) => {
  apiCache.set(key, { data, timestamp: Date.now() });
};

export const getLatestMovies = async (page = 1) => {
  const cacheKey = `latest_page_${page}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const res = await ophimClient.get(`/danh-sach/phim-moi-cap-nhat?page=${page}`);
    if (res.data) setToCache(cacheKey, res.data);
    return res.data;
  } catch (error) {
    console.error('Error fetching latest movies:', error);
    return null;
  }
};

export const getMovieDetails = async (slug) => {
  const cacheKey = `movie_${slug}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const res = await ophimClient.get(`/phim/${slug}`);
    if (res.data) setToCache(cacheKey, res.data);
    return res.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    return null;
  }
};

export const getMoviesByCategory = async (category, page = 1) => {
  const cacheKey = `cat_${category}_p${page}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const res = await ophimClient.get(`/v1/api/danh-sach/${category}?page=${page}`);
    if (res.data) setToCache(cacheKey, res.data);
    return res.data;
  } catch (error) {
    console.error(`Error fetching category ${category}:`, error);
    return null;
  }
};

export const getMoviesByGenre = async (genre, page = 1) => {
  const cacheKey = `genre_${genre}_p${page}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const res = await ophimClient.get(`/v1/api/the-loai/${genre}?page=${page}`);
    if (res.data) setToCache(cacheKey, res.data);
    return res.data;
  } catch (error) {
    console.error(`Error fetching genre ${genre}:`, error);
    return null;
  }
};

export const searchMovies = async (keyword, limit = 24) => {
  // Search không cache để đảm bảo kết quả mới nhất theo user gõ
  try {
    const res = await ophimClient.get(`/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&limit=${limit}`);
    return res.data;
  } catch (error) {
    console.error(`Error searching movies:`, error);
    return null;
  }
};

export const getMoviesByCountry = async (countrySlug, page = 1) => {
  const cacheKey = `country_${countrySlug}_p${page}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const res = await ophimClient.get(`/v1/api/quoc-gia/${countrySlug}?page=${page}`);
    if (res.data) setToCache(cacheKey, res.data);
    return res.data;
  } catch (error) {
    console.error(`Error fetching country ${countrySlug}:`, error);
    return null;
  }
};

export default ophimClient;
