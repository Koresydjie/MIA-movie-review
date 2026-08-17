import type { RequestHandler } from 'express';

import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';
import { imdbIdParamSchema, movieSearchQuerySchema } from './movies.schemas';
import type { MoviesService } from './movies.service';

export function createSearchController(moviesService: MoviesService): RequestHandler {
  return asyncHandler(async (request, response) => {
    const parsedQuery = movieSearchQuerySchema.safeParse(request.query);

    if (!parsedQuery.success) {
      response.status(400).json({
        error: 'Invalid movie search query.'
      });
      return;
    }

    const result = await moviesService.search(parsedQuery.data.search, parsedQuery.data.page);

    return sendSuccess(response, 'Movies fetched successfully.', result);
  });
}

export function createDetailController(moviesService: MoviesService): RequestHandler {
  return asyncHandler(async (request, response) => {
    const parsedParams = imdbIdParamSchema.safeParse(request.params);

    if (!parsedParams.success) {
      response.status(400).json({
        error: 'Invalid movie identifier.'
      });
      return;
    }

    const movie = await moviesService.getByImdbId(parsedParams.data.imdbId);

    if (!movie) {
      response.status(404).json({
        error: 'Movie not found.'
      });
      return;
    }

    return sendSuccess(response, 'Movie detail fetched successfully.', { movie });
  });
}
