import { Router } from 'express';

import type { AppConfig } from '../../config/env';
import { createAuthMiddleware } from '../../middlewares/auth.middleware';
import { createLoginController, meController } from './auth.controller';
import type { LoginAttemptLimiter } from './auth.rate-limit';
import { createAuthService, type AuthService } from './auth.service';

export type AuthRouterDependencies = {
  authService?: AuthService;
  loginAttemptLimiter?: LoginAttemptLimiter;
};

export function createAuthRouter(config: AppConfig, dependencies: AuthRouterDependencies = {}) {
  const authService = dependencies.authService ?? createAuthService(config);
  const router = Router();

  router.post('/auth/login', createLoginController(authService, dependencies.loginAttemptLimiter));
  router.get('/auth/me', createAuthMiddleware(authService), meController);

  return router;
}

export type { AuthService };
