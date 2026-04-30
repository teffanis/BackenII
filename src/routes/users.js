const express = require('express');
const { getProfile, updateProfile, getAllUsers } = require('../controllers/userController');
const verifyJWT = require('../middlewares/verifyJWT');
const roleMiddleware = require('../middlewares/roles');

const router = express.Router();

// ─── Rutas de perfil (cualquier usuario autenticado) ─────────────────────────
router.get('/profile', verifyJWT, getProfile);
router.put('/profile', verifyJWT, updateProfile);

// ─── Rutas de administrador ───────────────────────────────────────────────────
router.get('/admin/users', verifyJWT, roleMiddleware('admin'), getAllUsers);

module.exports = router;
