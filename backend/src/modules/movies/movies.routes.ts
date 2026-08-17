import { Router } from 'express';

import type { AppConfig } from '../../config/env';
import { createAuthMiddleware } from '../../middlewares/auth.middleware';
import type { AuthService } from '../auth/auth.service';
import { createDetailController, createSearchController } from './movies.controller';
import { createMoviesService, type MoviesService } from './movies.service';

export type MoviesRouterDependencies = {
  moviesService?: MoviesService;
};

export function createMoviesRouter(
  config: AppConfig,
  authService: AuthService,
  dependencies: MoviesRouterDependencies = {}
) {
  const moviesService = dependencies.moviesService ?? createMoviesService(config);
  const router = Router();
  const requireAuth = createAuthMiddleware(authService);

  router.get('/movies', requireAuth, createSearchController(moviesService));
  router.get('/movies/:imdbId', requireAuth, createDetailController(moviesService));

  return router;
}

export type { MoviesService };
