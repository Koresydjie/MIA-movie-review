import type { RequestHandler } from 'express';

import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';
import type { AuthenticatedLocals } from '../../middlewares/auth.middleware';
import { createLoginAttemptLimiter, type LoginAttemptLimiter } from './auth.rate-limit';
import { loginRequestSchema } from './auth.schemas';
import type { AuthService } from './auth.service';

const defaultLoginAttemptLimiter = createLoginAttemptLimiter();

export function createLoginController(
  authService: AuthService,
  loginAttemptLimiter: LoginAttemptLimiter = defaultLoginAttemptLimiter
): RequestHandler {
  return asyncHandler(async (request, response) => {
    const parsedBody = loginRequestSchema.safeParse(request.body);

    if (!parsedBody.success) {
      response.status(400).json({
        error: 'Invalid login request body.'
      });
      return;
    }

    const rateLimitKey = createLoginRateLimitKey(request.ip, parsedBody.data.email);

    if (loginAttemptLimiter.isBlocked(rateLimitKey)) {
      response.status(429).json({
        error: 'Too many login attempts. Try again later.'
      });
      return;
    }

    const result = await authService.login(parsedBody.data);

    if (!result) {
      loginAttemptLimiter.recordFailure(rateLimitKey);
      response.status(401).json({
        error: 'Invalid email or password.'
      });
      return;
    }

    loginAttemptLimiter.reset(rateLimitKey);
    return sendSuccess(response, 'Login succeeded.', result);
  });
}

export const meController: RequestHandler<unknown, unknown, unknown, unknown, AuthenticatedLocals> = (
  _request,
  response
) => {
  return sendSuccess(response, 'Authenticated user fetched.', {
    user: response.locals.authenticatedUser
  });
};

function createLoginRateLimitKey(ipAddress: string | undefined, email: string): string {
  return `${ipAddress || 'unknown'}:${email.trim().toLowerCase()}`;
}
