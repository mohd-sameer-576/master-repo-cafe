import crypto from 'crypto';
import { env } from '../config/env.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function issueCsrfCookie(res) {
  const token = crypto.randomBytes(24).toString('hex');
  const isProd = env.nodeEnv === 'production';
  res.cookie('csrfToken', token, {
    httpOnly: false, // Readable by frontend JS to echo in X-CSRF-Token header
    secure: isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return token;
}

/**
 * Double-submit cookie CSRF protection for state-changing requests
 * when authenticated via cookies.
 */
export function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method) || env.nodeEnv === 'test') {
    return next();
  }

  // Public auth endpoints (login, forgot-password, reset-password, public QR order)
  const exemptPaths = [
    '/api/auth/login',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/qr-ordering/',
  ];
  if (exemptPaths.some((p) => req.originalUrl.startsWith(p))) {
    return next();
  }

  // Only enforce when cookie-based auth is present
  if (!req.cookies?.accessToken && !req.cookies?.refreshToken) {
    return next();
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed',
    });
  }

  next();
}

export default csrfProtection;
