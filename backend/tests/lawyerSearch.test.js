const os = require('os');
const path = require('path');
const request = require('supertest');

process.env.UPLOAD_DIR = path.join(os.tmpdir(), 'lawflow-test-uploads');
const app = require('../src/app');
const { LawyerProfile } = require('../src/models');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('lawyer_search'));
afterEach(() => clearDB());
afterAll(() => stopDB());

async function addLawyer(name, specialization, city, status) {
  const { user } = await loginAs('lawyer');
  await LawyerProfile.create({
    user: user.id,
    fullName: name,
    barCouncilNumber: `PBC-${Math.floor(Math.random() * 9999)}`,
    specialization,
    city,
    experienceYears: 5,
    phone: '0300-0000000',
    credential: { path: '/tmp/x.pdf', originalName: 'x.pdf', mimeType: 'application/pdf', size: 10 },
    status,
  });
}

describe('FYP-12 search verified lawyers', () => {
  test('filters by specialization and city and returns only Approved profiles', async () => {
    await addLawyer('Adv. Approved Family Lahore', 'family', 'Lahore', 'Approved');
    await addLawyer('Adv. Pending Family Lahore', 'family', 'Lahore', 'Pending');
    await addLawyer('Adv. Approved Family Karachi', 'family', 'Karachi', 'Approved');
    await addLawyer('Adv. Approved Property Lahore', 'property', 'Lahore', 'Approved');
    const { auth } = await loginAs('client');

    const res = await request(app).get('/api/lawyers?specialization=family&city=lahore').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.lawyers.map((l) => l.fullName)).toEqual(['Adv. Approved Family Lahore']);

    const all = await request(app).get('/api/lawyers').set(auth);
    expect(all.body.lawyers).toHaveLength(3);
    expect(all.body.lawyers.every((l) => !l.fullName.includes('Pending'))).toBe(true);
  });

  test('returns an empty list when nothing matches', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).get('/api/lawyers?specialization=consumer&city=Multan').set(auth);
    expect(res.body.lawyers).toEqual([]);
  });
});
