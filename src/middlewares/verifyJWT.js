const jwt = require('jsonwebtoken');

/**
 * Middleware que verifica el JWT enviado en el header Authorization.
 * Formato esperado: "Bearer <token>"
 */
const verifyJWT = (req, res, next) => {
  const auth = req.headers.authorization;

  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  const token = auth.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido o expirado' });
    }
    req.user = decoded;
    next();
  });
};

module.exports = verifyJWT;
