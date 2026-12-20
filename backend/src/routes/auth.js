const express = require('express');
const bcrypt = require('bcryptjs');
const { User, RevokedToken } = require('../models');
const { HttpError, signToken, requireAuth } = require('../middleware');
const { validateRegistration } = require('../validators');

const router = express.Router();
const SALT_ROUNDS = 10;

// FYP-3: register a client or lawyer account. Only a salted bcrypt hash is stored.
router.post('/register', async (req, res) => {
  const errors = validateRegistration(req.body || {});
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);

  const { name, password, role = 'client' } = req.body;
  const email = req.body.email.trim().toLowerCase();
  if (await User.exists({ email })) throw new HttpError(409, 'This email is already registered');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name: name.trim(), email, passwordHash, role });
  res.status(201).json({ message: 'Account created. Please log in.', user: user.toPublic() });
});

// FYP-4: log in with email and password; returns a signed token and the user's role.
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new HttpError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) throw new HttpError(401, 'Invalid credentials');

  res.json({ token: signToken(user), user: user.toPublic() });
});

// FYP-13: end the session on the server, so a copied token stops working at once.
router.post('/logout', requireAuth, async (req, res) => {
  await RevokedToken.updateOne(
    { jti: req.user.jti },
    { $setOnInsert: { jti: req.user.jti, user: req.user.id, expiresAt: new Date(req.user.exp * 1000) } },
    { upsert: true }
  );
  res.json({ message: 'You have been logged out.' });
});

// The signed-in user's own account.
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(404, 'Account not found');
  res.json({ user: user.toPublic() });
});

module.exports = router;
