import type { AppConfig } from '../../config/env';

type OmdbSearchItem = {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
};

export type OmdbSearchResponse =
  | { Response: 'True'; Search: OmdbSearchItem[]; totalResults: string }
  | { Response: 'False'; Error: string };

type OmdbRating = {
  Source: string;
  Value: string;
};

export type OmdbDetailResponse =
  | {
      Response: 'True';
      Title: string;
      Year: string;
      Rated: string;
      Runtime: string;
      Genre: string;
      Director: string;
      Actors: string;
      Plot: string;
      Poster: string;
      imdbRating: string;
      imdbID: string;
      Type: string;
      BoxOffice: string;
      Ratings: OmdbRating[];
    }
  | { Response: 'False'; Error: string };

export type OmdbClient = {
  search(query: string, page: number): Promise<OmdbSearchResponse>;
  getByImdbId(imdbId: string): Promise<OmdbDetailResponse>;
};

const REQUEST_TIMEOUT_MS = 8000;

export class OmdbRequestError extends Error {}

export function createOmdbClient(config: AppConfig): OmdbClient {
  return {
    async search(query, page) {
      return requestOmdb(config, {
        s: query,
        page: String(page),
        type: 'movie'
      }) as Promise<OmdbSearchResponse>;
    },
    async getByImdbId(imdbId) {
      return requestOmdb(config, {
        i: imdbId,
        plot: 'full'
      }) as Promise<OmdbDetailResponse>;
    }
  };
}

async function requestOmdb(config: AppConfig, params: Record<string, string>): Promise<unknown> {
  const url = new URL(config.omdbBaseUrl);
  url.searchParams.set('apikey', config.omdbApiKey);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new OmdbRequestError(`OMDb responded with status ${response.status}.`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof OmdbRequestError) {
      throw error;
    }

    throw new OmdbRequestError('OMDb request failed.');
  } finally {
    clearTimeout(timeout);
  }
}
