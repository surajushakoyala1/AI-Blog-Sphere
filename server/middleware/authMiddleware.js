import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16 || secret.includes('replace_with_random')) {
    const err = new Error(
      'JWT_SECRET is not properly configured in server/.env (must be at least 16 characters).'
    );
    err.statusCode = 500;
    throw err;
  }
  return secret;
};

// Strictly require a valid JWT inside the httpOnly cookie
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401);
    throw new Error('Authentication required. Please log in.');
  }

  const decoded = jwt.verify(token, getJwtSecret());
  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    res.status(401);
    throw new Error('Account no longer exists. Please log in again.');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been suspended. Please contact an administrator.');
  }

  req.user = user;
  next();
});

// Optional auth for public routes that enhance responses when logged in
export const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return next();

    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 16 || secret.includes('replace_with_random')) return next();

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token on optional-auth public routes
  }
  return next();
};

// Role-based access control middleware
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires role: ${allowedRoles.join(' or ')}.`,
      });
    }

    return next();
  };
};
