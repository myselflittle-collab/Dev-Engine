import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHELL, isPinnedLibrary } from '../sw.js';
import { APPS } from '../js/appgen.js';

const root = new URL('../', import.meta.url);

test('every offline file exists', () => {
  for (const f of SHELL) assert.ok(fs.existsSync(new URL(f, root)), f);
});

test('every script, stylesheet and app template is available offline', () => {
  const need = [...['js', 'css'].flatMap((d) => fs.readdirSync(new URL(d, root)).map((f) => `${d}/${f}`)), ...APPS.flatMap((a) => a.files.map((f) => `apps/${a.id}/${f}`))];
  assert.deepEqual(need.filter((f) => !SHELL.includes(f)), []);
});

test('only version-pinned libraries are cached', () => {
  for (const u of ['https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', 'https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/lib/xterm.js', 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js']) assert.ok(isPinnedLibrary(u), u);
  for (const u of ['https://cdn.jsdelivr.net/npm/jszip/dist/jszip.min.js', 'https://api.anthropic.com/v1/messages', 'https://api.github.com/user', 'https://js.puter.com/v2/']) assert.ok(!isPinnedLibrary(u), u);
});
