import type { RequestHandler } from 'express';

import type { AuthenticatedLocals } from '../../middlewares/auth.middleware';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';
import { imdbIdParamSchema, reviewScoreBodySchema } from './reviews.schemas';
import type { ReviewsService } from './reviews.service';

export function createMyScoreController(reviewsService: ReviewsService): RequestHandler {
  return asyncHandler(async (request, response) => {
    const parsedParams = imdbIdParamSchema.safeParse(request.params);

    if (!parsedParams.success) {
      response.status(400).json({
        error: 'Invalid movie identifier.'
      });
      return;
    }

    const { authenticatedUser } = response.locals as AuthenticatedLocals;
    const score = await reviewsService.getMyScore(authenticatedUser.id, parsedParams.data.imdbId);

    return sendSuccess(response, 'Review score fetched successfully.', { score });
  });
}

export function createUpsertScoreController(reviewsService: ReviewsService): RequestHandler {
  return asyncHandler(async (request, response) => {
    const parsedParams = imdbIdParamSchema.safeParse(request.params);

    if (!parsedParams.success) {
      response.status(400).json({
        error: 'Invalid movie identifier.'
      });
      return;
    }

    const parsedBody = reviewScoreBodySchema.safeParse(request.body);

    if (!parsedBody.success) {
      response.status(400).json({
        error: 'Score must be an integer from 1 to 10.'
      });
      return;
    }

    const { authenticatedUser } = response.locals as AuthenticatedLocals;
    const score = await reviewsService.upsertScore(
      authenticatedUser.id,
      parsedParams.data.imdbId,
      parsedBody.data.score
    );

    return sendSuccess(response, 'Review score saved successfully.', { score });
  });
}
