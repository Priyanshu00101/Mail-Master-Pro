const { v4: uuidv4 } = require('uuid');

/**
 * Generate a unique UUID v4 identifier
 * @returns {string} A new UUID string
 */
function generateId() {
  return uuidv4();
}

module.exports = { generateId };
