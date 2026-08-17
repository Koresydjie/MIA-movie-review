import type { ErrorRequestHandler } from 'express';

import { logger } from '../lib/logger';

type HttpError = Error & {
  status?: number;
  statusCode?: number;
  type?: string;
};

export const errorMiddleware: ErrorRequestHandler = (error, request, response, _next) => {
  const statusCode = getSafeStatusCode(error);

  logger.error('Unhandled request error.', {
    method: request.method,
    path: request.path,
    statusCode,
    message: error instanceof Error ? error.message : 'Unknown error'
  });

  response.status(statusCode).json({
    error: getPublicErrorMessage(statusCode)
  });
};

function getSafeStatusCode(error: unknown): number {
  const candidate =
    typeof error === 'object' && error !== null
      ? (error as HttpError).status ?? (error as HttpError).statusCode
      : undefined;

  if (typeof candidate === 'number' && Number.isInteger(candidate) && candidate >= 400 && candidate < 500) {
    return candidate;
  }

  return 500;
}

function getPublicErrorMessage(statusCode: number): string {
  if (statusCode === 413) {
    return 'Request body is too large.';
  }

  if (statusCode >= 400 && statusCode < 500) {
    return 'Request could not be processed.';
  }

  return 'Internal server error.';
}
