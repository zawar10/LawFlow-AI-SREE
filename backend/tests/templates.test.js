const request = require('supertest');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('templates'));
afterEach(() => clearDB());
afterAll(() => stopDB());

const notice = {
  senderName: 'Sara Ahmed',
  senderAddress: '12 Model Town, Lahore',
  recipientName: 'Kamran Ali',
  recipientAddress: '45 Gulberg, Lahore',
  subject: 'Return of security deposit',
  facts: 'I vacated the flat on 1 November and my deposit has not been returned.',
  demand: 'Return the deposit of Rs. 60,000.',
  deadlineDays: '15',
};

function binary(res, cb) {
  const chunks = [];
  res.on('data', (c) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
}

describe('FYP-9 complaint, FIR and notice templates as PDF', () => {
  test('lists the three templates with their fields', async () => {
    const res = await request(app).get('/api/templates');
    expect(res.body.templates.map((t) => t.key)).toEqual(['complaint', 'fir', 'notice']);
    expect(res.body.templates[1].fields.some((f) => f.name === 'policeStation' && f.required)).toBe(true);
  });

  test('downloads a filled legal notice as a PDF within 5 seconds', async () => {
    const { auth } = await loginAs('client');
    const started = Date.now();
    const res = await request(app).post('/api/templates/notice/pdf').set(auth).send(notice).buffer(true).parse(binary);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(Date.now() - started).toBeLessThan(5000);
  });

  test('names every missing required field', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/templates/fir/pdf').set(auth).send({ policeStation: 'Gulberg' });
    expect(res.status).toBe(400);
    expect(res.body.errors.complainantName).toMatch(/required/);
    expect(res.body.errors.policeStation).toBeUndefined();
    expect(res.body.errors.witnesses).toBeUndefined();
  });

  test('needs a signed-in client', async () => {
    const res = await request(app).post('/api/templates/notice/pdf').send(notice);
    expect(res.status).toBe(401);
  });
});
