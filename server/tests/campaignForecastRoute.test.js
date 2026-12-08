// F15 (R8): tests HTTP del endpoint GET /api/campaign/forecast/:nodeId.
const express = require('express');
const http = require('http');
const db = require('../src/config/database');
const { initTestDb, seedTestData } = require('./setup');
const campaignRoutes = require('../src/routes/campaignRoutes');

let server;
let baseUrl;
const prevSkip = process.env.SKIP_AUTH;

beforeAll(async () => {
  await initTestDb();
  await seedTestData();
  await db('players').where('telegram_id', 123456).delete();
  await db('players').insert({
    telegram_id: 123456, username: 'devuser', first_name: 'Dev', display_name: 'Dev',
    level: 5, xp: 0, created_at: new Date().toISOString(),
  });
  const app = express();
  app.use(express.json());
  app.use('/api/campaign', campaignRoutes);
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  process.env.SKIP_AUTH = prevSkip;
  await new Promise((resolve) => server.close(resolve));
});

describe('GET /api/campaign/forecast/:nodeId (R8)', () => {
  test('sin autenticación devuelve 401', async () => {
    process.env.SKIP_AUTH = 'false';
    const res = await fetch(`${baseUrl}/api/campaign/forecast/a1n3`);
    expect(res.status).toBe(401);
  });

  test('nodo de combate válido devuelve 200 con contrato completo', async () => {
    process.env.SKIP_AUTH = 'true';
    const res = await fetch(`${baseUrl}/api/campaign/forecast/a1n3`, {
      headers: { 'x-skip-auth': 'true' },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.nodeId).toBe('a1n3');
    expect(['ventaja', 'parejo', 'desventaja']).toContain(body.verdict);
    expect(typeof body.powerRatio).toBe('number');
    expect(['ventaja', 'neutral', 'desventaja']).toContain(body.classAdvantage);
    expect(Array.isArray(body.activeBonuses)).toBe(true);
    expect(Array.isArray(body.enemyClasses)).toBe(true);
  });

  test('nodo inexistente o no-combate (manage) devuelve 400', async () => {
    process.env.SKIP_AUTH = 'true';
    const rMissing = await fetch(`${baseUrl}/api/campaign/forecast/no_existe`, {
      headers: { 'x-skip-auth': 'true' },
    });
    expect(rMissing.status).toBe(400);

    const rManage = await fetch(`${baseUrl}/api/campaign/forecast/a1n1`, {
      headers: { 'x-skip-auth': 'true' },
    });
    expect(rManage.status).toBe(400);

    const padded = encodeURIComponent(`${' '.repeat(45)}a1n3`);
    const rPadded = await fetch(`${baseUrl}/api/campaign/forecast/${padded}`, {
      headers: { 'x-skip-auth': 'true' },
    });
    expect(rPadded.status).toBe(400);
  });
});
