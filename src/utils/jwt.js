const jwt = require('jsonwebtoken');

/**
 * Genera un JWT firmado con userId y role del usuario.
 * @param {Object} user - Documento de Mongoose del usuario
 * @returns {string} Token JWT
 */
const generateJWT = (user) => {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

module.exports = { generateJWT };
