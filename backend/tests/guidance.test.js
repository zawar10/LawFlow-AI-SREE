const request = require('supertest');
const app = require('../src/app');
const { CATEGORY_KEYS } = require('../src/data/categories');
const { GUIDANCE } = require('../src/data/guidance');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('guidance'));
afterEach(() => clearDB());
afterAll(() => stopDB());

describe('FYP-8 action plan and evidence checklist', () => {
  test('every category has a numbered plan and a checklist', () => {
    CATEGORY_KEYS.forEach((key) => {
      expect(GUIDANCE[key].plan.length).toBeGreaterThanOrEqual(3);
      expect(GUIDANCE[key].checklist.length).toBeGreaterThanOrEqual(3);
    });
  });

  test('the result has the plan, a visible next step, the checklist and the disclaimer', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app)
      .post('/api/queries')
      .set(auth)
      .send({ description: 'My employer has not paid me for three months', category: 'employment' });
    const q = res.body.query;
    expect(q.actionPlan).toEqual(GUIDANCE.employment.plan);
    expect(q.nextStep).toBe(GUIDANCE.employment.plan[0]);
    expect(q.checklist).toContain('Salary slips or bank statements');
    expect(q.disclaimer).toBeTruthy();
  });
});
