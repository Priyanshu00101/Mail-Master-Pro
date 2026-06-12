const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mailmaster-pro-secret-key-2024';
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS) || 10;

/**
 * Hash a plaintext password using bcrypt
 * @param {string} password - The plaintext password
 * @returns {string} The bcrypt hash
 */
function hashPassword(password) {
  return bcrypt.hashSync(password, SALT_ROUNDS);
}

/**
 * Compare a plaintext password against a bcrypt hash
 * @param {string} password - The plaintext password
 * @param {string} hash - The bcrypt hash to compare against
 * @returns {boolean} True if password matches
 */
function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

/**
 * Generate a JWT token for a user
 * @param {Object} user - The user object (must have id, email, name, role)
 * @param {boolean} [rememberMe=false] - If true, token expires in 30 days; otherwise 1 day
 * @returns {string} The signed JWT token
 */
function generateToken(user, rememberMe = false) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  };
  const expiresIn = rememberMe ? '30d' : '1d';
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verify and decode a JWT token
 * @param {string} token - The JWT token to verify
 * @returns {Object|null} The decoded payload, or null if invalid
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

module.exports = { hashPassword, comparePassword, generateToken, verifyToken };
