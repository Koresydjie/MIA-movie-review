import type { HealthStatusPayload } from './health.types';

export function buildHealthStatus(serviceName: string): HealthStatusPayload {
  return {
    service: serviceName,
    status: 'ok',
    timestamp: new Date().toISOString()
  };
}
