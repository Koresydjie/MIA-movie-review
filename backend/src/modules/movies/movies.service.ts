import type { AppConfig } from '../../config/env';
import { createOmdbClient, OmdbRequestError, type OmdbClient } from './omdb.client';
import type { MovieDetail, MovieSearchResult, MovieSummary } from './movies.types';

export type MoviesService = {
  search(query: string, page: number): Promise<MovieSearchResult>;
  getByImdbId(imdbId: string): Promise<MovieDetail | null>;
};

const INVALID_API_KEY_ERROR = 'Invalid API key!';

export function createMoviesService(
  config: AppConfig,
  omdbClient: OmdbClient = createOmdbClient(config)
): MoviesService {
  return {
    async search(query, page) {
      const response = await omdbClient.search(query, page);

      if (response.Response === 'False') {
        if (response.Error === INVALID_API_KEY_ERROR) {
          throw new OmdbRequestError(response.Error);
        }

        return { results: [], page, totalResults: 0 };
      }

      return {
        results: response.Search.map(toMovieSummary),
        page,
        totalResults: Number(response.totalResults) || 0
      };
    },
    async getByImdbId(imdbId) {
      const response = await omdbClient.getByImdbId(imdbId);

      if (response.Response === 'False') {
        if (response.Error === INVALID_API_KEY_ERROR) {
          throw new OmdbRequestError(response.Error);
        }

        return null;
      }

      return {
        ...toMovieSummary(response),
        rated: response.Rated,
        runtime: response.Runtime,
        genre: response.Genre,
        director: response.Director,
        actors: response.Actors,
        plot: response.Plot,
        imdbRating: response.imdbRating,
        ratings: (response.Ratings || []).map((rating) => ({
          source: rating.Source,
          value: rating.Value
        })),
        boxOffice: response.BoxOffice
      };
    }
  };
}

function toMovieSummary(item: {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}): MovieSummary {
  return {
    imdbId: item.imdbID,
    title: item.Title,
    year: item.Year,
    type: item.Type,
    poster: item.Poster && item.Poster !== 'N/A' ? item.Poster : null
  };
}

export { OmdbRequestError };
