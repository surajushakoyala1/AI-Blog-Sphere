import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../middleware/authMiddleware.js';

const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const isSecureCookie = () =>
  process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

export const signAndSendToken = (res, userId) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const token = jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });

  res.cookie('token', token, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: 'lax',
    maxAge: DEFAULT_MAX_AGE_MS,
    path: '/',
  });

  return token;
};

export const clearTokenCookie = (res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: 'lax',
    expires: new Date(0),
    path: '/',
  });
};
