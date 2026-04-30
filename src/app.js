require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const passport = require('passport');
const connectDB = require('./config/database');

// Registrar estrategias de Passport
require('./strategies/localStrategy');
require('./strategies/githubStrategy');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');

const app = express();

// ─── Conexión a Base de Datos ──────────────────────────────────────────────────
connectDB();

// ─── Middleware Global ─────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// ─── Sesión (requerida por Passport OAuth) ────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

// ─── Ruta raíz ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'Sistema de Autenticación Híbrido - API v1',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      profile: '/api/v1/profile',
      admin: '/api/v1/admin/users',
    },
  });
});

// ─── Rutas ────────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', userRoutes);

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Ruta no encontrada: ${req.originalUrl}` });
});

// ─── Error global ─────────────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Error interno del servidor' });
});

module.exports = app;
