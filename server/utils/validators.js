/**
 * Validate an email address using regex
 * @param {string} email - The email address to validate
 * @returns {boolean} True if email is valid
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Validate that all required fields are present and truthy
 * @param {Object} fields - Object with field names as keys and their values
 * @returns {{ valid: boolean, missing: string[] }} Validation result with list of missing fields
 */
function validateRequired(fields) {
  const missing = [];
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
      missing.push(key);
    }
  }
  return {
    valid: missing.length === 0,
    missing
  };
}

/**
 * Validate password meets minimum requirements
 * @param {string} password - The password to validate
 * @returns {{ valid: boolean, message: string }} Validation result
 */
function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' };
  }
  return { valid: true, message: 'Password is valid' };
}

module.exports = { validateEmail, validateRequired, validatePassword };
