/**
 * JWT Authentication & RBAC Middleware
 * Uses SecurityMiddleware for admin isolation and cryptographic security
 */
require('../utils/moduleResolver');
const jwt = require('jsonwebtoken');
const { ensureJwtSecret } = require('../utils/envLoader');
const SecurityMiddleware = require('../../Security-Management/auth_role_middleware');

function getJwtSecret() {
  return process.env.JWT_SECRET || ensureJwtSecret();
}

function extractToken(req) {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.token || req.cookies?.customer_token || null;
}

function authenticateToken(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'অননুমোদিত অ্যাক্সেস! টোকেন অনুপস্থিত।'
    });
  }

  jwt.verify(token, getJwtSecret(), (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'অবৈধ বা মেয়াদোত্তীর্ণ টোকেন!'
      });
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  const check = SecurityMiddleware.verifyAdminAccess(req.user);
  if (!check.authorized) {
    return res.status(check.statusCode).json({
      success: false,
      message: check.message
    });
  }
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
  getJwtSecret,
  extractToken
};
