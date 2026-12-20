import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_IN_PROD = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'CLIENT_URL'];

export function validateEnv() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const missing = [];

  if (nodeEnv === 'production') {
    for (const key of REQUIRED_IN_PROD) {
      if (!process.env[key]) missing.push(key);
    }
  } else {
    // In development/test, require JWT secrets or provide clear error if missing outside test
    if (nodeEnv !== 'test') {
      if (!process.env.MONGO_URI) missing.push('MONGO_URI');
      if (!process.env.JWT_ACCESS_SECRET) missing.push('JWT_ACCESS_SECRET');
      if (!process.env.JWT_REFRESH_SECRET) missing.push('JWT_REFRESH_SECRET');
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. ` +
      `Copy backend/.env.example to backend/.env and configure them.`
    );
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production-min-32',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production-min-32',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '12h',
  persistAuthSession: process.env.PERSIST_AUTH_SESSION === 'true',
  cookieSameSite: process.env.COOKIE_SAME_SITE || ((process.env.NODE_ENV || 'development') === 'production' ? 'strict' : 'lax'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  allowedOrigins: [
    ...(process.env.CLIENT_URL || 'http://localhost:5173').split(','),
    ...(process.env.FRONTEND_URL || 'http://localhost:5173').split(','),
    ...((process.env.NODE_ENV || 'development') !== 'production'
      ? ['http://localhost:5173', 'http://127.0.0.1:5173']
      : []),
  ]
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  disabledModules: (process.env.DISABLED_MODULES || '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean),
};

export default env;
