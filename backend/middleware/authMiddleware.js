const jwt = require('jsonwebtoken');

/**
 * @typedef {import('express').Request & { user?: { id?: string; _id?: string; role?: string } }} AuthRequest
 * @typedef {import('express').Response} Response
 * @typedef {import('express').NextFunction} NextFunction
 */

/**
 * @param {AuthRequest} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = /** @type {{ id?: string; _id?: string; role?: string }} */ (
      jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
    );

    req.user = {
      id: decoded.id || decoded._id,
      _id: decoded._id || decoded.id,
      role: decoded.role
    };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

/**
 * @param {AuthRequest} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied: Admin privileges required' });
};

module.exports = { protect, adminOnly };