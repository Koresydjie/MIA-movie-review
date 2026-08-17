import cors from 'cors';
import express from 'express';

import { API_BASE_PATH } from './config/constants';
import type { AppConfig } from './config/env';
import { errorMiddleware } from './middlewares/error.middleware';
import { notFoundMiddleware } from './middlewares/not-found.middleware';
import type { LoginAttemptLimiter } from './modules/auth/auth.rate-limit';
import { createAuthRouter } from './modules/auth/auth.routes';
import { createAuthService, type AuthService } from './modules/auth/auth.service';
import { createHealthRouter } from './modules/health/health.routes';
import { createMoviesRouter } from './modules/movies/movies.routes';
import type { MoviesService } from './modules/movies/movies.service';
import { createReviewsRouter } from './modules/reviews/reviews.routes';
import type { ReviewsService } from './modules/reviews/reviews.service';

export type AppDependencies = {
  authService?: AuthService;
  loginAttemptLimiter?: LoginAttemptLimiter;
  moviesService?: MoviesService;
  reviewsService?: ReviewsService;
};

export function createApp(config: AppConfig, dependencies: AppDependencies = {}) {
  const app = express();
  const authService = dependencies.authService ?? createAuthService(config);

  app.disable('x-powered-by');

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.frontendOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin "${origin}" is not allowed by CORS.`));
      }
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb', parameterLimit: 50 }));

  app.use(
    API_BASE_PATH,
    createAuthRouter(config, {
      authService,
      loginAttemptLimiter: dependencies.loginAttemptLimiter
    })
  );
  app.use(
    API_BASE_PATH,
    createMoviesRouter(config, authService, {
      moviesService: dependencies.moviesService
    })
  );
  app.use(
    API_BASE_PATH,
    createReviewsRouter(authService, {
      reviewsService: dependencies.reviewsService
    })
  );
  app.use(API_BASE_PATH, createHealthRouter(config));

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
