const crypto = require('crypto');

/**
 * SHA-1 password hashing per explicit project specification.
 * Note: For real-world production deployments, migrate to bcrypt/Argon2id/scrypt.
 */
function hashPasswordSHA1(plainPassword) {
  return crypto.createHash('sha1').update(String(plainPassword)).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function isValidContactNo(contact) {
  return /^\d{10}$/.test(String(contact || '').trim());
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

module.exports = {
  hashPasswordSHA1,
  generateToken,
  isValidEmail,
  isValidContactNo,
  slugify,
};
