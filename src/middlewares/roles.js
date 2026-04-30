/**
 * Middleware de autorización por roles.
 * Uso: roleMiddleware('admin') o roleMiddleware('admin', 'moderator')
 */
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Acceso denegado: permisos insuficientes' });
    }
    next();
  };
};

module.exports = roleMiddleware;
