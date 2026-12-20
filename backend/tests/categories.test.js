const request = require('supertest');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('categories'));
afterEach(() => clearDB());
afterAll(() => stopDB());

describe('FYP-6 select the legal category', () => {
  test('lists the 9 legal domains', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.categories).toHaveLength(9);
    expect(res.body.categories[0]).toEqual(expect.objectContaining({ key: 'fraud', name: 'Fraud and Cheating' }));
  });

  test('a category is required and must be one of the list', async () => {
    const { auth } = await loginAs('client');
    const missing = await request(app).post('/api/queries').set(auth).send({ description: 'Someone cheated me' });
    const unknown = await request(app).post('/api/queries').set(auth).send({ description: 'x', category: 'tax' });
    expect(missing.status).toBe(400);
    expect(missing.body.errors.category).toBeDefined();
    expect(unknown.status).toBe(400);
  });

  test('the chosen category is saved and returned with the query', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'Bounced cheque', category: 'fraud' });
    expect(res.body.query.category).toEqual({ key: 'fraud', name: 'Fraud and Cheating' });
    const again = await request(app).get(`/api/queries/${res.body.query.id}`).set(auth);
    expect(again.body.query.category.key).toBe('fraud');
  });
});
