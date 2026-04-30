const bcrypt = require('bcrypt');
const passport = require('passport');
const User = require('../models/User');
const { generateJWT } = require('../utils/jwt');

const SALT_ROUNDS = 10;
const COOKIE_MAX_AGE = 3600000; // 1 hora en ms

// ─── POST /api/v1/auth/register ───────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name,
      email,
      password: hash,
      role: role === 'admin' ? 'admin' : 'user',
    });

    const token = generateJWT(user);

    res.cookie('authToken', token, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: COOKIE_MAX_AGE,
    });

    return res.status(201).json({ message: 'Usuario registrado exitosamente', token, user });
  } catch (error) {
    console.error('Error en register:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── POST /api/v1/auth/login ──────────────────────────────────────────────────
const login = (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: info?.message || 'Credenciales inválidas' });

    const token = generateJWT(user);

    res.cookie('authToken', token, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: COOKIE_MAX_AGE,
    });

    return res.status(200).json({ message: 'Login exitoso', token, user });
  })(req, res, next);
};

// ─── POST /api/v1/auth/logout ─────────────────────────────────────────────────
const logout = (req, res) => {
  res.clearCookie('authToken');
  req.logout?.(() => {});
  req.session?.destroy(() => {});
  return res.status(200).json({ message: 'Logged out successfully' });
};

// ─── GET /api/v1/auth/github/callback ────────────────────────────────────────
const githubCallback = (req, res) => {
  const token = generateJWT(req.user);

  res.cookie('authToken', token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
  });

  return res.status(200).json({ message: 'Login con GitHub exitoso', token, user: req.user });
};

module.exports = { register, login, logout, githubCallback };
