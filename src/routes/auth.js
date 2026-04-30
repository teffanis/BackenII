const express = require('express');
const passport = require('passport');
const { register, login, logout, githubCallback } = require('../controllers/authController');

const router = express.Router();

// ─── Autenticación Local ──────────────────────────────────────────────────────
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// ─── OAuth GitHub ─────────────────────────────────────────────────────────────
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login', session: true }),
  githubCallback
);

module.exports = router;
