const request = require('supertest');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');

const account = { name: 'Bilal', email: 'bilal@example.com', password: 'Secret123', confirmPassword: 'Secret123' };

beforeAll(() => startDB('login'));
beforeEach(async () => {
  await clearDB();
  await request(app).post('/api/auth/register').send(account);
});
afterAll(() => stopDB());

describe('FYP-4 log in and log out', () => {
  test('logs in with correct credentials and returns a token and role', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'BILAL@example.com', password: 'Secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.role).toBe('client');
  });

  test('shows "Invalid credentials" for a wrong password or unknown email', async () => {
    const wrong = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Wrong1234' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'no@example.com', password: 'Secret123' });
    expect(wrong.status).toBe(401);
    expect(wrong.body.message).toBe('Invalid credentials');
    expect(unknown.body.message).toBe('Invalid credentials');
  });

  test('protected routes need a valid token', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Secret123' });
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('bilal@example.com');
    const none = await request(app).get('/api/auth/me');
    expect(none.status).toBe(401);
    const bad = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
    expect(bad.status).toBe(401);
  });
});
