import { api } from './api';

export async function searchMovies({ search, page = 1 } = {}) {
  const response = await api.get('/movies', { params: { search, page } });

  return response.data;
}

export async function getMovieDetail(imdbId) {
  const response = await api.get(`/movies/${encodeURIComponent(imdbId)}`);

  return response.data;
}
