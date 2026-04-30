/**
 * Middleware de control de acceso basado en roles.
 * Debe usarse DESPUÉS de protectRoutes, ya que depende de req.user.
 *
 * @param {...string} allowedRoles - Roles permitidos (ej: 'admin', 'user')
 * @returns {Function} Middleware de Express
 *
 * @example
 * router.get('/admin', protectRoutes, roleMiddleware('admin'), handler);
 */
function roleMiddleware(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}`,
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
