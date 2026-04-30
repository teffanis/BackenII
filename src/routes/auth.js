const express = require('express');
const bcrypt = require('bcrypt');
const passport = require('passport');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

const SALT_ROUNDS = 10;
const COOKIE_MAX_AGE = 3600000; // 1 hora en ms

// ─── POST /api/auth/register ───────────────────────────────────────────────────
/**
 * Registra un nuevo usuario.
 * Body: { first_name, last_name, email, password, role? }
 */
router.post('/register', async (req, res) => {
  try {
    const { first_name, last_name, email, password, role } = req.body;

    // Validación básica de campos requeridos
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      first_name,
      last_name,
      email,
      password: hashedPassword,
      // Solo se permite asignar rol 'admin' si se envía explícitamente;
      // en producción esto debería requerir permisos adicionales.
      role: role === 'admin' ? 'admin' : 'user',
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }
    console.error('Error en registro:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
/**
 * Autentica al usuario con email y contraseña (Passport Local Strategy).
 * Responde con JWT en el body Y en una cookie segura firmada.
 * Body: { email, password }
 */
router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      console.error('Error en login:', err.message);
      return res.status(500).json({ message: 'Error interno del servidor' });
    }
    if (!user) {
      return res.status(401).json({ message: info?.message || 'Credenciales inválidas' });
    }

    const token = generateToken(user);

    // Cookie segura firmada (HttpOnly + SameSite)
    res.cookie('currentUser', token, {
      httpOnly: true,
      signed: true,
      sameSite: 'Strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: COOKIE_MAX_AGE,
    });

    return res.status(200).json({
      message: 'Login exitoso',
      token,
      user,
    });
  })(req, res, next);
});

// ─── POST /api/auth/logout ─────────────────────────────────────────────────────
/**
 * Cierra sesión eliminando la cookie del cliente.
 */
router.post('/logout', (req, res) => {
  res.clearCookie('currentUser');
  return res.status(200).json({ message: 'Sesión cerrada exitosamente' });
});

module.exports = router;
