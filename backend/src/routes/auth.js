const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { HttpError } = require('../middleware');
const { validateRegistration } = require('../validators');

const router = express.Router();
const SALT_ROUNDS = 10;

// FYP-3: register a client or lawyer account. Only a salted bcrypt hash is stored.
router.post('/register', async (req, res) => {
  const errors = validateRegistration(req.body || {});
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);

  const { name, email, password, role = 'client' } = req.body;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name: name.trim(), email: email.trim(), passwordHash, role });
  res.status(201).json({ message: 'Account created. Please log in.', user: user.toPublic() });
});

module.exports = router;
