const request = require('supertest');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('queries'));
afterEach(() => clearDB());
afterAll(() => stopDB());

describe('FYP-5 submit a description and keep history', () => {
  test('saves a description with its date', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'My landlord kept my deposit.', category: 'tenancy' });
    expect(res.status).toBe(201);
    expect(res.body.query.description).toBe('My landlord kept my deposit.');
    expect(new Date(res.body.query.createdAt).toString()).not.toBe('Invalid Date');
  });

  test('requires a description of at most 2,000 characters', async () => {
    const { auth } = await loginAs('client');
    const empty = await request(app).post('/api/queries').set(auth).send({ description: '   ', category: 'tenancy' });
    const long = await request(app).post('/api/queries').set(auth).send({ description: 'a'.repeat(2001), category: 'tenancy' });
    expect(empty.status).toBe(400);
    expect(long.status).toBe(400);
    expect(long.body.errors.description).toMatch(/2000/);
  });

  test('history shows only the user\'s own queries, newest first', async () => {
    const a = await loginAs('client');
    const b = await loginAs('client');
    await request(app).post('/api/queries').set(a.auth).send({ description: 'first', category: 'fraud' });
    await new Promise((r) => setTimeout(r, 20));
    await request(app).post('/api/queries').set(a.auth).send({ description: 'second', category: 'fraud' });
    const other = await request(app).post('/api/queries').set(b.auth).send({ description: 'not yours', category: 'fraud' });

    const list = await request(app).get('/api/queries').set(a.auth);
    expect(list.body.queries.map((q) => q.description)).toEqual(['second', 'first']);

    const forbidden = await request(app).get(`/api/queries/${other.body.query.id}`).set(a.auth);
    expect(forbidden.status).toBe(404);
  });

  test('only clients can submit queries', async () => {
    const { auth } = await loginAs('lawyer');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'x', category: 'fraud' });
    expect(res.status).toBe(403);
  });
});
