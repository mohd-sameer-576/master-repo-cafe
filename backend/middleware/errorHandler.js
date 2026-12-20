import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);

  if (env.nodeEnv !== 'test') {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  }

  // Handle Mongoose duplicate key error cleanly
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
    });
  }

  // Never leak stack traces or internal DB details in production
  const message =
    statusCode === 500 && env.nodeEnv === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.nodeEnv === 'development' && err.stack ? { stack: err.stack } : {}),
  });
}

export default errorHandler;
