const jwt = require('jsonwebtoken');

/**
 * Genera un JWT con los claims mínimos necesarios.
 * @param {Object} user - Documento de usuario Mongoose
 * @returns {string} Token firmado
 */
function generateToken(user) {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

/**
 * Middleware que protege rutas verificando el JWT en el header Authorization.
 * Soporta también cookies firmadas (currentUser) como origen alternativo.
 */
function protectRoutes(req, res, next) {
  let token = null;

  // 1. Intentar desde header Authorization: Bearer <token>
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // 2. Fallback: cookie firmada
  if (!token && req.signedCookies && req.signedCookies['currentUser']) {
    token = req.signedCookies['currentUser'];
  }

  if (!token) {
    return res.status(401).json({ message: 'No autorizado: token requerido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    return res.status(401).json({ message: 'Token inválido' });
  }
}

module.exports = { generateToken, protectRoutes };
