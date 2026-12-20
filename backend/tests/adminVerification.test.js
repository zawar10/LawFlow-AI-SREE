const os = require('os');
const path = require('path');
const request = require('supertest');

process.env.UPLOAD_DIR = path.join(os.tmpdir(), 'lawflow-test-uploads');
const app = require('../src/app');
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(() => startDB('admin_verification'));
afterEach(() => clearDB());
afterAll(() => stopDB());

async function pendingLawyer() {
  const lawyer = await loginAs('lawyer');
  await request(app)
    .put('/api/lawyers/me')
    .set(lawyer.auth)
    .field('fullName', 'Adv. Usman Tariq')
    .field('barCouncilNumber', 'PBC-2012-1180')
    .field('specialization', 'property')
    .field('city', 'Lahore')
    .field('experienceYears', '12')
    .field('phone', '0321-7654321')
    .attach('credential', Buffer.from('%PDF-1.4 test'), { filename: 'card.pdf', contentType: 'application/pdf' });
  return lawyer;
}

describe('FYP-11 admin approves or rejects lawyer profiles', () => {
  test('the admin sees pending profiles and can approve one', async () => {
    const lawyer = await pendingLawyer();
    const admin = await loginAs('admin');
    const list = await request(app).get('/api/admin/lawyers').set(admin.auth);
    expect(list.body.lawyers).toHaveLength(1);
    expect(list.body.lawyers[0]).toMatchObject({ fullName: 'Adv. Usman Tariq', status: 'Pending', specialization: 'Property Dispute' });

    const approve = await request(app).post(`/api/admin/lawyers/${list.body.lawyers[0].id}/approve`).set(admin.auth);
    expect(approve.body.lawyer.status).toBe('Approved');
    const me = await request(app).get('/api/lawyers/me').set(lawyer.auth);
    expect(me.body.profile.status).toBe('Approved');
  });

  test('rejecting needs a reason, and the lawyer sees it', async () => {
    const lawyer = await pendingLawyer();
    const admin = await loginAs('admin');
    const [row] = (await request(app).get('/api/admin/lawyers').set(admin.auth)).body.lawyers;
    const noReason = await request(app).post(`/api/admin/lawyers/${row.id}/reject`).set(admin.auth).send({ reason: ' ' });
    expect(noReason.status).toBe(400);
    await request(app).post(`/api/admin/lawyers/${row.id}/reject`).set(admin.auth).send({ reason: 'Licence number does not match the card' });
    const me = await request(app).get('/api/lawyers/me').set(lawyer.auth);
    expect(me.body.profile).toMatchObject({ status: 'Rejected', rejectionReason: 'Licence number does not match the card' });
  });

  test('the admin can open the uploaded credential', async () => {
    await pendingLawyer();
    const admin = await loginAs('admin');
    const [row] = (await request(app).get('/api/admin/lawyers').set(admin.auth)).body.lawyers;
    const file = await request(app).get(`/api/admin/lawyers/${row.id}/credential`).set(admin.auth);
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toMatch(/pdf/);
  });

  test('only administrators can use the verification screen', async () => {
    const client = await loginAs('client');
    const lawyer = await loginAs('lawyer');
    expect((await request(app).get('/api/admin/lawyers').set(client.auth)).status).toBe(403);
    expect((await request(app).get('/api/admin/lawyers').set(lawyer.auth)).status).toBe(403);
  });
});
