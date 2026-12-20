const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { User } = require('../src/models');

// Registers (or creates, for admins) a user and returns an auth header for it.
async function loginAs(role = 'client', email = `${role}${Date.now()}${Math.random()}@example.com`) {
  const password = 'Secret123';
  if (role === 'admin') {
    await User.create({ name: 'Admin', email, role, passwordHash: await bcrypt.hash(password, 4) });
  } else {
    await request(app)
      .post('/api/auth/register')
      .send({ name: `Test ${role}`, email, password, confirmPassword: password, role });
  }
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { auth: { Authorization: `Bearer ${res.body.token}` }, user: res.body.user };
}

module.exports = { loginAs };
