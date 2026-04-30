const User = require('../models/User');

// ─── GET /api/v1/profile ──────────────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.status(200).json({ user });
  } catch (error) {
    console.error('Error al obtener perfil:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── PUT /api/v1/profile ──────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { name },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.status(200).json({ message: 'Perfil actualizado', user: updated });
  } catch (error) {
    console.error('Error al actualizar perfil:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── GET /api/v1/admin/users (solo admin) ────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({ users });
  } catch (error) {
    console.error('Error al obtener usuarios:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getProfile, updateProfile, getAllUsers };
