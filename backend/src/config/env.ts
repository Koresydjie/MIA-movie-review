import dotenv from 'dotenv';

import {
  DEFAULT_BACKEND_PORT,
  DEFAULT_JWT_EXPIRES_IN,
  DEFAULT_NODE_ENV,
  DEFAULT_OMDB_BASE_URL,
  DEFAULT_SERVICE_NAME
} from './constants';

dotenv.config();

const VALID_NODE_ENVS = new Set(['development', 'test', 'production']);

export type AppConfig = {
  nodeEnv: string;
  port: number;
  frontendOrigins: string[];
  serviceName: string;
  databaseUrl?: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  omdbApiKey: string;
  omdbBaseUrl: string;
};

export function loadAppEnv(envSource: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = readNodeEnv(envSource.NODE_ENV);
  const port = readPort(envSource.PORT);
  const frontendOrigins = readFrontendOrigins(envSource.FRONTEND_ORIGINS);
  const serviceName = envSource.BACKEND_SERVICE_NAME?.trim() || DEFAULT_SERVICE_NAME;
  const databaseUrl = envSource.DATABASE_URL?.trim();
  const jwtSecret = readJwtSecret(envSource.JWT_SECRET, nodeEnv);
  const jwtExpiresIn = envSource.JWT_EXPIRES_IN?.trim() || DEFAULT_JWT_EXPIRES_IN;
  const omdbApiKey = envSource.OMDB_API_KEY?.trim() || (nodeEnv === 'test' ? 'test-omdb-key' : '');

  if (nodeEnv !== 'test' && !databaseUrl) {
    throw new Error('DATABASE_URL is required outside test runtime.');
  }

  if (nodeEnv !== 'test' && !omdbApiKey) {
    throw new Error('OMDB_API_KEY is required outside test runtime.');
  }

  return {
    nodeEnv,
    port,
    frontendOrigins,
    serviceName,
    databaseUrl: databaseUrl || undefined,
    jwtSecret,
    jwtExpiresIn,
    omdbApiKey,
    omdbBaseUrl: DEFAULT_OMDB_BASE_URL
  };
}

function readNodeEnv(rawValue?: string): string {
  const nodeEnv = rawValue?.trim() || DEFAULT_NODE_ENV;

  if (!VALID_NODE_ENVS.has(nodeEnv)) {
    throw new Error(
      `NODE_ENV must be one of ${Array.from(VALID_NODE_ENVS).join(', ')}. Received "${nodeEnv}".`
    );
  }

  return nodeEnv;
}

function readPort(rawValue?: string): number {
  const resolvedValue = rawValue?.trim() || String(DEFAULT_BACKEND_PORT);
  const port = Number(resolvedValue);

  if (!/^\d+$/.test(resolvedValue) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer from 1 to 65535. Received "${resolvedValue}".`);
  }

  return port;
}

function readFrontendOrigins(rawValue?: string): string[] {
  const resolvedValue = rawValue?.trim();

  if (!resolvedValue) {
    throw new Error('FRONTEND_ORIGINS is required.');
  }

  const origins = resolvedValue
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error('FRONTEND_ORIGINS must include at least one origin.');
  }

  return origins;
}

function readRequiredValue(rawValue: string | undefined, name: string): string {
  const resolvedValue = rawValue?.trim();

  if (!resolvedValue) {
    throw new Error(`${name} is required.`);
  }

  return resolvedValue;
}

function readJwtSecret(rawValue: string | undefined, nodeEnv: string): string {
  const jwtSecret = readRequiredValue(rawValue, 'JWT_SECRET');

  if (nodeEnv === 'test') {
    return jwtSecret;
  }

  const normalizedSecret = jwtSecret.toLowerCase();
  const isKnownWeakSecret =
    normalizedSecret.includes('replace') ||
    normalizedSecret.includes('change-me') ||
    normalizedSecret.includes('changeme') ||
    normalizedSecret.includes('placeholder') ||
    normalizedSecret === 'secret' ||
    normalizedSecret === 'jwt-secret' ||
    normalizedSecret === 'test-secret';

  if (jwtSecret.length < 32 || isKnownWeakSecret) {
    throw new Error(
      'JWT_SECRET must be at least 32 characters and must not use a placeholder value outside test runtime.'
    );
  }

  return jwtSecret;
}
