import { Router } from 'express';

import { createAuthMiddleware } from '../../middlewares/auth.middleware';
import type { AuthService } from '../auth/auth.service';
import { createMyScoreController, createUpsertScoreController } from './reviews.controller';
import { createReviewsService, type ReviewsService } from './reviews.service';

export type ReviewsRouterDependencies = {
  reviewsService?: ReviewsService;
};

export function createReviewsRouter(
  authService: AuthService,
  dependencies: ReviewsRouterDependencies = {}
) {
  const reviewsService = dependencies.reviewsService ?? createReviewsService();
  const router = Router();
  const requireAuth = createAuthMiddleware(authService);

  router.get('/reviews/:imdbId/me', requireAuth, createMyScoreController(reviewsService));
  router.put('/reviews/:imdbId', requireAuth, createUpsertScoreController(reviewsService));

  return router;
}

export type { ReviewsService };
