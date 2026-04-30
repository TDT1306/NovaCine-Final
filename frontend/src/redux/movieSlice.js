import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../api/apiClient';

export const fetchMovies = createAsyncThunk('movies/fetchMovies', async (searchTerm = '') => {
  const response = await apiClient.get('/movies', {
      params: searchTerm ? { search: searchTerm } : {}
  });
  return response.data;
});

const movieSlice = createSlice({
  name: 'movies',
  initialState: {
    list: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    searchTerm: '',
  },
  reducers: {
      setSearchTerm: (state, action) => {
          state.searchTerm = action.payload;
      }
  },
  extraReducers(builder) {
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { setSearchTerm } = movieSlice.actions;

export default movieSlice.reducer;
