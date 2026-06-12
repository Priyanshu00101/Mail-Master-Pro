const { verifyToken } = require('../services/authService');
const { createDataService } = require('../services/dataService');

const userService = createDataService('users.json');

/**
 * JWT Authentication Middleware
 * Extracts Bearer token from Authorization header,
 * verifies it, and attaches the full user object (sans password) to req.user
 */
function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authorization header provided.'
      });
    }

    // Support "Bearer <token>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid authorization format. Use: Bearer <token>'
      });
    }

    const token = parts[1];
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid or expired token.'
      });
    }

    // Look up the full user from the data store
    const user = userService.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. User no longer exists.'
      });
    }

    // Attach user to request, excluding password
    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authentication failed.'
    });
  }
}

module.exports = authMiddleware;
