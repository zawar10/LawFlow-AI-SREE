const request = require('supertest');
const app = require('../src/app');
const { CATEGORY_KEYS } = require('../src/data/categories');
const { LAWS } = require('../src/data/laws');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('laws'));
afterEach(() => clearDB());
afterAll(() => stopDB());

describe('FYP-7 laws and sections for the category', () => {
  test('every category has at least one law with act, section and summary', () => {
    CATEGORY_KEYS.forEach((key) => {
      expect(LAWS[key].length).toBeGreaterThan(0);
      LAWS[key].forEach((law) => {
        expect(law.act).toEqual(expect.any(String));
        expect(law.section).toEqual(expect.any(String));
        expect(law.summary.length).toBeGreaterThan(10);
      });
    });
  });

  test('the query result lists the laws for its category and a disclaimer', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app)
      .post('/api/queries')
      .set(auth)
      .send({ description: 'A man snatched my phone near Liberty Market', category: 'theft' });
    expect(res.body.query.laws.map((l) => l.section)).toContain('154');
    expect(res.body.query.disclaimer).toMatch(/not legal advice/);
  });
});
