import axios from 'axios';

const ophimClient = axios.create({
  baseURL: 'https://ophim1.com',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getLatestMovies = async (page = 1) => {
  try {
    const res = await ophimClient.get(`/danh-sach/phim-moi-cap-nhat?page=${page}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching latest movies from Ophim:', error);
    return null;
  }
};

export const getMovieDetails = async (slug) => {
  try {
    const res = await ophimClient.get(`/phim/${slug}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching movie details from Ophim:', error);
    return null;
  }
};

export const getMoviesByCategory = async (category, page = 1) => {
  // categories: phim-le, phim-bo, hoat-hinh
  try {
    const res = await ophimClient.get(`/v1/api/danh-sach/${category}?page=${page}`);
    return res.data;
  } catch (error) {
    console.error(`Error fetching category ${category} from Ophim:`, error);
    return null;
  }
};

export const getMoviesByGenre = async (genre, page = 1) => {
  // genres: hanh-dong, tinh-cam, kinh-di, hai-huoc...
  try {
    const res = await ophimClient.get(`/v1/api/the-loai/${genre}?page=${page}`);
    return res.data;
  } catch (error) {
    console.error(`Error fetching genre ${genre} from Ophim:`, error);
    return null;
  }
};

export const searchMovies = async (keyword, limit = 24) => {
  try {
    const res = await ophimClient.get(`/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&limit=${limit}`);
    return res.data;
  } catch (error) {
    console.error(`Error searching movies for keyword ${keyword}:`, error);
    return null;
  }
};

export const getMoviesByCountry = async (countrySlug, page = 1) => {
  // countrySlug: viet-nam, au-my, trung-quoc, han-quoc, nhat-ban, thai-lan, ...
  try {
    const res = await ophimClient.get(`/v1/api/quoc-gia/${countrySlug}?page=${page}`);
    return res.data;
  } catch (error) {
    console.error(`Error fetching country ${countrySlug} from Ophim:`, error);
    return null;
  }
};

export default ophimClient;

