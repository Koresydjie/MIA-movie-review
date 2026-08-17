import { Router } from 'express';

import type { AppConfig } from '../../config/env';
import { createHealthController } from './health.controller';

export function createHealthRouter(config: AppConfig) {
  const router = Router();

  router.get('/health', createHealthController(config));

  return router;
}
