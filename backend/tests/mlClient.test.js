const http = require('http');
const request = require('supertest');

// A fake NLP service whose behaviour each test chooses.
let mode = 'ok';
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (mode === 'slow') return setTimeout(() => res.end('{}'), 1500);
    if (mode === 'error') { res.statusCode = 503; return res.end('{"detail":"model not loaded"}'); }
    if (mode === 'garbage') return res.end('{"category":"tax","confidence":2}');
    const text = JSON.parse(body).text;
    const confidence = mode === 'unsure' ? 0.31 : 0.86;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      category: text.includes('instagram') ? 'cybercrime' : 'fraud',
      confidence,
      alternatives: [{ category: 'cybercrime', confidence }, { category: 'fraud', confidence: 0.2 }, { category: 'harassment', confidence: 0.1 }],
      modelVersion: 'test',
    }));
  });
});

let app;
let mlClient;
const { startDB, clearDB, stopDB } = require('./setup');
const { loginAs } = require('./helpers');

beforeAll(async () => {
  await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve));
  // Point the already-loaded config at the fake service.
  const config = require('../src/config');
  config.mlServiceUrl = `http://127.0.0.1:${fake.address().port}`;
  config.mlTimeoutMs = 500;
  app = require('../src/app');
  mlClient = require('../src/mlClient');
  await startDB('ml_client');
});
afterEach(async () => { mode = 'ok'; await clearDB(); });
afterAll(async () => { await stopDB(); await new Promise((r) => fake.close(r)); });

describe('FYP-14 NLP service client with manual fallback', () => {
  test('returns the service answer when it is available', async () => {
    const r = await mlClient.classify('fake instagram account asking for money');
    expect(r).toMatchObject({ available: true, category: 'cybercrime', confidence: 0.86, confident: true });
  });

  test('falls back when the service is slow, failing, unreachable or returns nonsense', async () => {
    mode = 'slow';
    expect(await mlClient.classify('x')).toEqual({ available: false, reason: 'timeout' });
    mode = 'error';
    expect((await mlClient.classify('x')).available).toBe(false);
    mode = 'garbage';
    expect(await mlClient.classify('x')).toEqual({ available: false, reason: 'unexpected response' });
  });

  test('POST /api/queries/classify tells the user to choose manually when the service is down', async () => {
    mode = 'error';
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries/classify').set(auth).send({ description: 'Someone cheated me' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ available: false, suggestion: null });
    expect(res.body.message).toMatch(/choose the category/);
  });

  test('POST /api/queries/classify returns a suggestion with its name and confidence', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries/classify').set(auth).send({ description: 'fake instagram profile' });
    expect(res.body.suggestion).toEqual({ key: 'cybercrime', name: 'Cybercrime', confidence: 0.86 });
    expect(res.body.alternatives).toHaveLength(3);
  });

  test('a low-confidence answer gives no suggestion, only alternatives', async () => {
    mode = 'unsure';
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries/classify').set(auth).send({ description: 'something happened' });
    expect(res.body.suggestion).toBeNull();
    expect(res.body.alternatives[0].confidence).toBe(0.31);
  });
});

describe('FYP-16 the AI result is stored with the query', () => {
  test('keeping a confident AI suggestion marks the category as detected by AI', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'fake instagram account', category: 'cybercrime' });
    expect(res.body.query).toMatchObject({ categorySource: 'ai', ai: { key: 'cybercrime', name: 'Cybercrime', confidence: 0.86 } });
  });

  test('when the user picks another category, the choice wins and the AI guess is kept for review', async () => {
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'fake instagram account', category: 'harassment' });
    expect(res.body.query.category.key).toBe('harassment');
    expect(res.body.query.categorySource).toBe('manual');
    expect(res.body.query.ai.key).toBe('cybercrime');
  });

  test('when the service is down the query is still saved with the manual category', async () => {
    mode = 'error';
    const { auth } = await loginAs('client');
    const res = await request(app).post('/api/queries').set(auth).send({ description: 'someone cheated me', category: 'fraud' });
    expect(res.status).toBe(201);
    expect(res.body.query).toMatchObject({ categorySource: 'manual', ai: null });
  });
});

test('unreachable service is reported as unavailable', async () => {
  const config = require('../src/config');
  const saved = config.mlServiceUrl;
  config.mlServiceUrl = 'http://127.0.0.1:1';
  expect(await mlClient.classify('x')).toEqual({ available: false, reason: 'unreachable' });
  config.mlServiceUrl = saved;
});
