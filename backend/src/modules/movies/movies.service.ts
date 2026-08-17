import type { AppConfig } from '../../config/env';
import {
  createOmdbClient,
  OmdbRequestError,
  type OmdbClient,
  type OmdbSearchResponse
} from './omdb.client';
import type { MovieDetail, MovieSearchResult, MovieSummary } from './movies.types';

export type MoviesService = {
  search(query: string, page: number): Promise<MovieSearchResult>;
  getByImdbId(imdbId: string): Promise<MovieDetail | null>;
};

const INVALID_API_KEY_ERROR = 'Invalid API key!';
const SEARCH_RESULTS_PAGE_SIZE = 12;
const OMDB_SEARCH_PAGE_SIZE = 10;

export function createMoviesService(
  config: AppConfig,
  omdbClient: OmdbClient = createOmdbClient(config)
): MoviesService {
  return {
    async search(query, page) {
      const response = await searchWithFallback(omdbClient, query, page);

      if (!response) {
        return { results: [], page, totalResults: 0 };
      }

      const pageStartIndex = (page - 1) * SEARCH_RESULTS_PAGE_SIZE;
      const startOffsetInOmdbPage = pageStartIndex % OMDB_SEARCH_PAGE_SIZE;
      const requiredResultCount = startOffsetInOmdbPage + SEARCH_RESULTS_PAGE_SIZE;
      const searchItems = [...response.Search];
      let nextOmdbPage = response.page + 1;

      while (
        searchItems.length < requiredResultCount &&
        searchItems.length < response.totalResults
      ) {
        const nextResponse = await searchOmdbWithFallback(omdbClient, query, nextOmdbPage);

        if (!nextResponse) {
          break;
        }

        searchItems.push(...nextResponse.Search);
        nextOmdbPage += 1;
      }

      const paginatedResults = searchItems
        .slice(startOffsetInOmdbPage, startOffsetInOmdbPage + SEARCH_RESULTS_PAGE_SIZE)
        .map(toMovieSummary);

      return {
        results: rankMovies(paginatedResults, query),
        page,
        totalResults: response.totalResults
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

async function searchWithFallback(
  omdbClient: OmdbClient,
  query: string,
  page: number
): Promise<
  | {
      Search: Extract<OmdbSearchResponse, { Response: 'True' }>['Search'];
      totalResults: number;
      page: number;
    }
  | null
> {
  const response = await searchOmdbWithFallback(omdbClient, query, page);

  if (!response) {
    return null;
  }

  return {
    Search: response.Search,
    totalResults: Number(response.totalResults) || 0,
    page
  };
}

async function searchOmdbWithFallback(
  omdbClient: OmdbClient,
  query: string,
  page: number
): Promise<Extract<OmdbSearchResponse, { Response: 'True' }> | null> {
  let invalidApiKeyError: OmdbRequestError | null = null;

  for (const candidate of buildSearchCandidates(query)) {
    const response = await omdbClient.search(candidate, page);

    if (response.Response === 'False') {
      if (response.Error === INVALID_API_KEY_ERROR) {
        invalidApiKeyError = new OmdbRequestError(response.Error);
        break;
      }

      continue;
    }

    return response;
  }

  if (invalidApiKeyError) {
    throw invalidApiKeyError;
  }

  return null;
}

function buildSearchCandidates(query: string): string[] {
  const normalizedQuery = normalizeQuery(query);
  const candidates = [query.trim()];

  if (normalizedQuery && normalizedQuery !== candidates[0]) {
    candidates.push(normalizedQuery);
  }

  for (const token of normalizedQuery.split(' ')) {
    if (token.length >= 4) {
      const shortenedToken = token.slice(0, -1);

      if (shortenedToken.length >= 4 && !candidates.includes(shortenedToken)) {
        candidates.push(shortenedToken);
      }
    }
  }

  return candidates.filter(Boolean);
}

function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function rankMovies(movies: MovieSummary[], query: string): MovieSummary[] {
  const normalizedQuery = normalizeQuery(query);

  return [...movies].sort((left, right) => {
    const scoreDifference = scoreMovie(right, normalizedQuery) - scoreMovie(left, normalizedQuery);

    if (scoreDifference !== 0) {
      return scoreDifference;
    }

    return parseMovieYear(right.year) - parseMovieYear(left.year);
  });
}

function scoreMovie(movie: MovieSummary, normalizedQuery: string): number {
  const normalizedTitle = normalizeQuery(movie.title);

  if (!normalizedQuery) {
    return 0;
  }

  if (normalizedTitle === normalizedQuery) {
    return 500;
  }

  if (normalizedTitle.startsWith(normalizedQuery)) {
    return 400;
  }

  if (normalizedTitle.includes(normalizedQuery)) {
    return 300;
  }

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const titleTokens = normalizedTitle.split(' ').filter(Boolean);
  let score = 0;

  for (const token of queryTokens) {
    if (titleTokens.includes(token)) {
      score += 120;
      continue;
    }

    const matchingPrefix = titleTokens.find((titleToken) => titleToken.startsWith(token));

    if (matchingPrefix) {
      score += 80;
    }
  }

  return score;
}

function parseMovieYear(year: string): number {
  const matchedYear = year.match(/\d{4}/);

  return matchedYear ? Number(matchedYear[0]) : 0;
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
