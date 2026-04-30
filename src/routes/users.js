const express = require('express');
const User = require('../models/User');
const { protectRoutes } = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');

const router = express.Router();

// ─── GET /api/users/profile ────────────────────────────────────────────────────
/**
 * Ruta protegida: devuelve el perfil del usuario autenticado.
 * Requiere JWT válido (cualquier rol).
 */
router.get('/profile', protectRoutes, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error('Error al obtener perfil:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// ─── PUT /api/users/profile ────────────────────────────────────────────────────
/**
 * Ruta protegida: actualiza first_name y last_name del usuario autenticado.
 * Requiere JWT válido (cualquier rol).
 */
router.put('/profile', protectRoutes, async (req, res) => {
  try {
    const { first_name, last_name } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { first_name, last_name },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ message: 'Perfil actualizado', user: updated });
  } catch (error) {
    console.error('Error al actualizar perfil:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// ─── GET /api/users/admin/all ──────────────────────────────────────────────────
/**
 * Ruta de administrador: devuelve todos los usuarios registrados.
 * Requiere JWT válido con rol 'admin'.
 */
router.get('/admin/all', protectRoutes, roleMiddleware('admin'), async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json({ total: users.length, users });
  } catch (error) {
    console.error('Error al listar usuarios:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// ─── DELETE /api/users/admin/:id ──────────────────────────────────────────────
/**
 * Ruta de administrador: elimina un usuario por su ID.
 * Requiere JWT válido con rol 'admin'.
 */
router.delete('/admin/:id', protectRoutes, roleMiddleware('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Un admin no puede eliminarse a sí mismo
    if (id === req.user.userId) {
      return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta' });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({ message: 'Usuario eliminado', user: deleted });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID de usuario inválido' });
    }
    console.error('Error al eliminar usuario:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// ─── PATCH /api/users/admin/:id/role ──────────────────────────────────────────
/**
 * Ruta de administrador: cambia el rol de un usuario.
 * Requiere JWT válido con rol 'admin'.
 * Body: { role: 'user' | 'admin' }
 */
router.patch('/admin/:id/role', protectRoutes, roleMiddleware('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: "El rol debe ser 'user' o 'admin'" });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({ message: 'Rol actualizado', user: updated });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID de usuario inválido' });
    }
    console.error('Error al cambiar rol:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
