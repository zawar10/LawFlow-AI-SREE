const request = require('supertest');
const app = require('../src/app');
const { User } = require('../src/models');
const { startDB, clearDB, stopDB } = require('./setup');

const valid = { name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'Secret123', confirmPassword: 'Secret123' };

beforeAll(() => startDB('register'));
afterEach(() => clearDB());
afterAll(() => stopDB());

describe('FYP-3 register', () => {
  test('creates a client account and stores only a bcrypt hash', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Ayesha Khan', email: 'ayesha@example.com', role: 'client' });
    const stored = await User.findOne({ email: 'ayesha@example.com' });
    expect(stored.passwordHash).not.toBe('Secret123');
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  test('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/register').send({ ...valid, name: 'Other' });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already registered/);
  });

  test('returns a clear message for each invalid field', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'bad', password: 'short', confirmPassword: 'different' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors).sort()).toEqual(['confirmPassword', 'email', 'name', 'password']);
  });

  test('allows lawyer accounts but never admin self-registration', async () => {
    const lawyer = await request(app).post('/api/auth/register').send({ ...valid, role: 'lawyer' });
    expect(lawyer.status).toBe(201);
    expect(lawyer.body.user.role).toBe('lawyer');
    const admin = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, email: 'x@example.com', role: 'admin' });
    expect(admin.status).toBe(400);
  });
});
