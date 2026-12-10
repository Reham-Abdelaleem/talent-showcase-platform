import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

/** Serves a fake built client so the static and SPA fallback behaviour can be checked. */
let dir;
let server;
let base;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-dist-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html><body>APP_SHELL</body></html>');
  fs.writeFileSync(path.join(dir, 'assets', 'app.js'), 'console.log("bundle");');

  const app = createApp({ clientDir: dir });
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the root path serves the app shell', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /APP_SHELL/);
});

test('client-side routes fall back to the app shell', async () => {
  for (const route of ['/settings', '/learners/LRN-1001']) {
    const res = await fetch(`${base}${route}`);
    assert.equal(res.status, 200, route);
    assert.match(await res.text(), /APP_SHELL/, route);
  }
});

test('static assets are served as files', async () => {
  const res = await fetch(`${base}/assets/app.js`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /bundle/);
});

test('unknown API routes still return JSON 404, not the app shell', async () => {
  const res = await fetch(`${base}/api/does-not-exist`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.message.includes('No route'), true);
});

test('non-GET requests outside the API are not answered by the app shell', async () => {
  const res = await fetch(`${base}/settings`, { method: 'POST' });
  assert.equal(res.status, 404);
});
