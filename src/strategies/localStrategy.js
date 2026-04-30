const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/User');

passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
      try {
        // Se necesita el campo password que está oculto por defecto (select: false)
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user || !user.password) {
          return done(null, false, { message: 'Credenciales inválidas' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return done(null, false, { message: 'Credenciales inválidas' });
        }
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  )
);
