const os = require('os');
const path = require('path');
const request = require('supertest');

process.env.UPLOAD_DIR = path.join(os.tmpdir(), 'lawflow-test-uploads');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('lawyer_registration'));
afterEach(() => clearDB());
afterAll(() => stopDB());

const fields = {
  fullName: 'Adv. Hina Raza',
  barCouncilNumber: 'PBC-2016-4471',
  specialization: 'family',
  city: 'Lahore',
  experienceYears: '8',
  phone: '0300-1234567',
};
const pdf = Buffer.from('%PDF-1.4\n% test credential\n');

function submit(auth, data = fields, file = { buffer: pdf, name: 'licence.pdf', type: 'application/pdf' }) {
  let req = request(app).put('/api/lawyers/me').set(auth);
  Object.entries(data).forEach(([k, v]) => {
    req = req.field(k, v);
  });
  if (file) req = req.attach('credential', file.buffer, { filename: file.name, contentType: file.type });
  return req;
}

describe('FYP-10 lawyer registration and credentials', () => {
  test('a lawyer submits a profile with a PDF credential and it is Pending', async () => {
    const { auth } = await loginAs('lawyer');
    const res = await submit(auth);
    expect(res.status).toBe(200);
    expect(res.body.profile).toMatchObject({ fullName: 'Adv. Hina Raza', status: 'Pending', credentialName: 'licence.pdf' });
    const me = await request(app).get('/api/lawyers/me').set(auth);
    expect(me.body.profile.specialization).toEqual({ key: 'family', name: 'Family and Marriage' });
  });

  test('requires every field and a credential file', async () => {
    const { auth } = await loginAs('lawyer');
    const res = await submit(auth, { fullName: '' }, null);
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors)).toEqual(
      expect.arrayContaining(['fullName', 'barCouncilNumber', 'specialization', 'city', 'phone', 'experienceYears', 'credential'])
    );
  });

  test('rejects files that are not PDF/JPG or are larger than 5 MB', async () => {
    const { auth } = await loginAs('lawyer');
    const wrongType = await submit(auth, fields, { buffer: Buffer.from('hi'), name: 'a.txt', type: 'text/plain' });
    expect(wrongType.status).toBe(400);
    expect(wrongType.body.message).toMatch(/PDF or JPG/);
    const big = await submit(auth, fields, { buffer: Buffer.alloc(5 * 1024 * 1024 + 1), name: 'big.pdf', type: 'application/pdf' });
    expect(big.status).toBe(400);
    expect(big.body.message).toMatch(/5 MB/);
  });

  test('clients cannot open the lawyer profile', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).get('/api/lawyers/me').set(auth);
    expect(res.status).toBe(403);
  });
});
