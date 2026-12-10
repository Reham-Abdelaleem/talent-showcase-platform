import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { validateEmployerProfile } from '../src/utils/validators.js';
import { ApiError } from '../src/utils/ApiError.js';

const saved = [];
const employerStub = {
  async list() { return saved; },
  async getById(id) {
    const found = saved.find((p) => p.id === id);
    if (!found) throw ApiError.notFound('Employer profile not found');
    return found;
  },
  async create(body) {
    const payload = validateEmployerProfile(body);
    const doc = { id: `emp-${saved.length + 1}`, ...payload, created_at: new Date(0) };
    saved.push(doc);
    return doc;
  },
};

let server;
let base;

before(async () => {
  const app = createApp({ services: { employers: employerStub }, clientDir: null });
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}/api/employers`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const post = (body, contentType = 'application/json') =>
  fetch(base, { method: 'POST', headers: { 'Content-Type': contentType }, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('validateEmployerProfile trims, lower-cases the email, and reports every bad field', () => {
  const clean = validateEmployerProfile({ name: ' Dina ', email: 'Dina@Acme.EG ', company: ' Acme ' });
  assert.deepEqual(clean, { name: 'Dina', email: 'dina@acme.eg', company: 'Acme' });

  try {
    validateEmployerProfile({ email: 'bad' });
    assert.fail('expected 400');
  } catch (err) {
    assert.equal(err.status, 400);
    assert.deepEqual(err.details.map((d) => d.field).sort(), ['company', 'email', 'name']);
  }
});

test('POST /api/employers creates a profile and returns 201', async () => {
  const res = await post({ name: 'Dina Hany', email: 'dina@acme.eg', company: 'Acme' });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.name, 'Dina Hany');
  assert.ok(body.id);
});

test('POST /api/employers rejects invalid JSON bodies with 400', async () => {
  const res = await post('[]');
  assert.equal(res.status, 400);
});

test('POST /api/employers rejects non-JSON content with 415', async () => {
  const res = await post('name=x', 'text/plain');
  assert.equal(res.status, 415);
});

test('GET /api/employers lists saved profiles', async () => {
  const res = await fetch(base);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.items.length, 1);
});

test('GET /api/employers/:id returns 404 for an unknown profile', async () => {
  const res = await fetch(`${base}/missing`);
  assert.equal(res.status, 404);
});
