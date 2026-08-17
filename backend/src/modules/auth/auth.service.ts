import bcrypt from 'bcrypt';

import type { AppConfig } from '../../config/env';
import { signAccessToken, verifyAccessToken } from '../../lib/jwt';
import { prisma } from '../../lib/prisma';
import type { AuthenticatedUser, LoginCredentials, LoginResult } from './auth.types';

type UserRecord = {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
};

export type AuthService = {
  login(credentials: LoginCredentials): Promise<LoginResult | null>;
  getUserFromToken(token: string): Promise<AuthenticatedUser | null>;
};

export function createAuthService(config: AppConfig): AuthService {
  return {
    async login(credentials) {
      const user = await prisma.user.findUnique({
        where: {
          email: credentials.email
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          passwordHash: true
        }
      });

      if (!user || !(await bcrypt.compare(credentials.password, user.passwordHash))) {
        return null;
      }

      return {
        token: signAccessToken(
          {
            sub: user.id,
            email: user.email
          },
          config.jwtSecret,
          config.jwtExpiresIn
        ),
        user: toAuthenticatedUser(user)
      };
    },
    async getUserFromToken(token) {
      const payload = verifyAccessToken(token, config.jwtSecret);

      if (!payload) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: {
          id: payload.sub,
          email: payload.email
        },
        select: {
          id: true,
          email: true,
          fullName: true
        }
      });

      return user ? toAuthenticatedUser(user) : null;
    }
  };
}

function toAuthenticatedUser(user: Omit<UserRecord, 'passwordHash'>): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName
  };
}
