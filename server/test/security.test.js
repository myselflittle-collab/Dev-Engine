import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { WebSocket } from 'ws';
import { isAuthorized, resolveStatic } from '../security.js';

test('without a token, other websites cannot connect', () => {
  const ok = (origin) => isAuthorized({ token: '', given: null, origin });
  assert.ok(ok('http://localhost:8080')); assert.ok(ok('http://127.0.0.1:3001')); assert.ok(ok(undefined));
  for (const o of ['https://evil.example', 'http://localhost.evil.example', 'null', '']) assert.ok(!ok(o), o);
});

test('with a token, only the right token connects', () => {
  assert.ok(isAuthorized({ token: 's3cret', given: 's3cret', origin: 'https://me.github.io' }));
  for (const g of ['wrong', '', null]) assert.ok(!isAuthorized({ token: 's3cret', given: g, origin: 'http://localhost' }));
});

test('static files stay inside the public folder', () => {
  const root = path.resolve('/srv/app');
  assert.equal(resolveStatic(root, '/'), path.join(root, 'index.html'));
  assert.equal(resolveStatic(root, '/js/app.js'), path.join(root, 'js/app.js'));
  for (const p of ['/%', '/..%2fapp-secret/x', '/%2e%2e/etc/passwd', '/.git/config', '/.env', '/server/server.js', '/a%00.js']) assert.equal(resolveStatic(root, p), null, p);
});

test('the running server rejects foreign origins and survives malformed URLs', async () => {
  const PORT = 39600 + Math.floor(Math.random() * 300);
  const env = { ...process.env, PORT: String(PORT) }; delete env.DEVENGINE_TOKEN; delete env.HOST;
  const srv = spawn(process.execPath, ['server.js'], { env, stdio: 'pipe' });
  try {
    await new Promise((r) => srv.stdout.on('data', (d) => /running/.test(d) && r()));
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws?project=x`, { origin: 'https://evil.example' });
    assert.equal(await new Promise((r) => ws.on('close', r)), 4401);
    assert.equal((await fetch(`http://127.0.0.1:${PORT}/%`)).status, 404);
    assert.equal((await fetch(`http://127.0.0.1:${PORT}/health`)).status, 200);
  } finally { srv.kill(); }
});

test('refuses to open to the network without a token', async () => {
  const env = { ...process.env, HOST: '0.0.0.0', PORT: '0' }; delete env.DEVENGINE_TOKEN;
  const srv = spawn(process.execPath, ['server.js'], { env, stdio: 'ignore' });
  assert.equal(await new Promise((r) => srv.on('exit', r)), 1);
});
