import { api } from './api';

export async function getMyReviewScore(imdbId) {
  const response = await api.get(`/reviews/${encodeURIComponent(imdbId)}/me`);

  return response.data;
}

export async function saveMyReviewScore(imdbId, score) {
  const response = await api.put(`/reviews/${encodeURIComponent(imdbId)}`, { score });

  return response.data;
}
