export type MovieSummary = {
  imdbId: string;
  title: string;
  year: string;
  type: string;
  poster: string | null;
};

export type MovieRating = {
  source: string;
  value: string;
};

export type MovieDetail = MovieSummary & {
  rated: string;
  runtime: string;
  genre: string;
  director: string;
  actors: string;
  plot: string;
  imdbRating: string;
  ratings: MovieRating[];
  boxOffice: string;
};

export type MovieSearchResult = {
  results: MovieSummary[];
  page: number;
  totalResults: number;
};
