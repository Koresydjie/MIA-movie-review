const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;

type LoginAttempt = {
  count: number;
  resetAt: number;
};

export type LoginAttemptLimiter = {
  isBlocked(key: string): boolean;
  recordFailure(key: string): void;
  reset(key: string): void;
};

export function createLoginAttemptLimiter(
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS,
  now = () => Date.now()
): LoginAttemptLimiter {
  const attempts = new Map<string, LoginAttempt>();

  function getCurrentAttempt(key: string): LoginAttempt | null {
    const attempt = attempts.get(key);

    if (!attempt) {
      return null;
    }

    if (attempt.resetAt <= now()) {
      attempts.delete(key);
      return null;
    }

    return attempt;
  }

  return {
    isBlocked(key) {
      const attempt = getCurrentAttempt(key);
      return Boolean(attempt && attempt.count >= maxAttempts);
    },
    recordFailure(key) {
      const attempt = getCurrentAttempt(key);

      if (!attempt) {
        attempts.set(key, {
          count: 1,
          resetAt: now() + windowMs
        });
        return;
      }

      attempts.set(key, {
        ...attempt,
        count: attempt.count + 1
      });
    },
    reset(key) {
      attempts.delete(key);
    }
  };
}
