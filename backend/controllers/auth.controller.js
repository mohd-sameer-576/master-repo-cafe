import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { issueCsrfCookie } from '../middleware/csrfProtection.js';
import {
  loginUser,
  rotateRefreshToken,
  revokeRefreshToken,
  requestPasswordReset,
  resetPassword,
} from '../services/auth.service.js';
import User from '../models/User.js';
import { recordAuditLog } from '../utils/audit.js';

function setAuthCookies(res, accessToken, refreshToken) {
  const isProd = env.nodeEnv === 'production';
  const baseOptions = {
    httpOnly: true,
    secure: isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
  };

  res.cookie('accessToken', accessToken, {
    ...baseOptions,
    ...(env.persistAuthSession ? { maxAge: 15 * 60 * 1000 } : {}),
    path: '/',
  });

  res.cookie('refreshToken', refreshToken, {
    ...baseOptions,
    ...(env.persistAuthSession ? { maxAge: 12 * 60 * 60 * 1000 } : {}),
    path: '/api/auth',
  });

  return issueCsrfCookie(res);
}

function clearAuthCookies(res) {
  const isProd = env.nodeEnv === 'production';
  const baseOptions = {
    secure: isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
  };
  res.clearCookie('accessToken', { ...baseOptions, path: '/' });
  res.clearCookie('refreshToken', { ...baseOptions, path: '/api/auth' });
  res.clearCookie('csrfToken', { ...baseOptions, path: '/' });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await loginUser({
      email,
      password,
      meta: { userAgent: req.headers['user-agent'], ipAddress: req.ip },
    });

    const csrfToken = setAuthCookies(res, accessToken, refreshToken);
    await recordAuditLog({
      businessId: user.businessId,
      user,
      action: 'AUTH_LOGIN',
      resource: 'User',
      resourceId: user._id,
      ipAddress: req.ip,
    });

    res.json({ success: true, user, csrfToken });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;
    const { user, accessToken, refreshToken } = await rotateRefreshToken(rawRefreshToken, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    const csrfToken = setAuthCookies(res, accessToken, refreshToken);
    res.json({ success: true, user, csrfToken });
  } catch (err) {
    clearAuthCookies(res);
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await revokeRefreshToken(req.cookies?.refreshToken);
    clearAuthCookies(res);
    if (req.user) {
      await recordAuditLog({
        businessId: req.user.businessId,
        user: req.user,
        action: 'AUTH_LOGOUT',
        resource: 'User',
        resourceId: req.user._id,
        ipAddress: req.ip,
      });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  const csrfToken = req.cookies?.csrfToken || issueCsrfCookie(res);
  res.json({ success: true, user: req.user, csrfToken });
}

export async function forgotPassword(req, res, next) {
  try {
    const result = await requestPasswordReset(req.body.email);
    res.json({
      success: true,
      message: 'If that email exists, password reset instructions have been sent.',
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleResetPassword(req, res, next) {
  try {
    await resetPassword(req.body);
    res.json({ success: true, message: 'Password has been reset successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}
