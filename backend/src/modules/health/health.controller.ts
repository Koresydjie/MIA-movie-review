import type { RequestHandler } from 'express';

import type { AppConfig } from '../../config/env';
import { sendSuccess } from '../../utils/api-response';
import { buildHealthStatus } from './health.service';

export function createHealthController(config: AppConfig): RequestHandler {
  return (_request, response) => {
    const payload = buildHealthStatus(config.serviceName);

    return sendSuccess(response, 'Backend health check succeeded.', payload);
  };
}
