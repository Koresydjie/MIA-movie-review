import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';

export type AccessTokenPayload = {
  sub: string;
  email: string;
};

export function signAccessToken(
  payload: AccessTokenPayload,
  secret: string,
  expiresIn: string
): string {
  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions['expiresIn']
  };

  return jwt.sign(payload, secret, options);
}

export function verifyAccessToken(token: string, secret: string): AccessTokenPayload | null {
  try {
    const payload = jwt.verify(token, secret);

    if (!isAccessTokenPayload(payload)) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email
    };
  } catch {
    return null;
  }
}

function isAccessTokenPayload(payload: unknown): payload is AccessTokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as AccessTokenPayload).sub === 'string' &&
    typeof (payload as AccessTokenPayload).email === 'string'
  );
}
