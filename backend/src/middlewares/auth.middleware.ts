import type { RequestHandler } from 'express';

import type { AuthenticatedUser } from '../modules/auth/auth.types';
import type { AuthService } from '../modules/auth/auth.service';

export type AuthenticatedLocals = {
  authenticatedUser: AuthenticatedUser;
};

export function createAuthMiddleware(authService: AuthService): RequestHandler {
  return async (request, response, next) => {
    const token = readBearerToken(request.headers.authorization);

    if (!token) {
      response.status(401).json({
        error: 'Authentication token is required.'
      });
      return;
    }

    const user = await authService.getUserFromToken(token);

    if (!user) {
      response.status(401).json({
        error: 'Authentication token is invalid or expired.'
      });
      return;
    }

    response.locals.authenticatedUser = user;
    next();
  };
}

function readBearerToken(headerValue: string | undefined): string | null {
  if (!headerValue) {
    return null;
  }

  const [scheme, token, extra] = headerValue.split(' ');

  if (scheme !== 'Bearer' || !token || extra) {
    return null;
  }

  return token;
}
