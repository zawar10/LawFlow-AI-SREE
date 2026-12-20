const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const config = require('../src/config');
const { RevokedToken } = require('../src/models');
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

  test('FYP-13: a token stops working on the server after logout', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Secret123' });
    const auth = { Authorization: `Bearer ${login.body.token}` };
    expect((await request(app).get('/api/auth/me').set(auth)).status).toBe(200);

    const out = await request(app).post('/api/auth/logout').set(auth);
    expect(out.status).toBe(200);

    // The same (copied) token is now rejected.
    const after = await request(app).get('/api/auth/me').set(auth);
    expect(after.status).toBe(401);
    expect(after.body.message).toMatch(/logged out/);

    // The revoked entry expires when the token would have expired.
    const entry = await RevokedToken.findOne({ jti: jwt.decode(login.body.token).jti });
    expect(entry.expiresAt.getTime()).toBe(jwt.decode(login.body.token).exp * 1000);
  });

  test('FYP-13: logging out on one device does not end another session', async () => {
    const first = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Secret123' });
    const second = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Secret123' });
    await request(app).post('/api/auth/logout').set({ Authorization: `Bearer ${first.body.token}` });
    const other = await request(app).get('/api/auth/me').set({ Authorization: `Bearer ${second.body.token}` });
    expect(other.status).toBe(200);
  });

  test('FYP-13: old tokens without an id (issued by v1.0) are refused', async () => {
    const me = await request(app).post('/api/auth/login').send({ email: 'bilal@example.com', password: 'Secret123' });
    const old = jwt.sign({ sub: me.body.user.id, role: 'client', name: 'Bilal' }, config.jwtSecret, { expiresIn: '1h' });
    const res = await request(app).get('/api/auth/me').set({ Authorization: `Bearer ${old}` });
    expect(res.status).toBe(401);
  });
});
