import test from 'node:test';
import assert from 'node:assert/strict';
import { websiteMode, pastedCode, repoIn, normalizePlan, buildSteps, stepPrompt, stepContext, outline, withImportMap, smokeProblems } from '../js/agentplan.js';

test('rich websites are built as code, simple ones in the visual editor', () => {
  for (const t of ['website like ShopNet, a 3D fashion mall', 'a heavily animated site for my vet clinic', 'shop website with cart and checkout']) assert.equal(websiteMode(t), 'code', t);
  assert.equal(websiteMode('a simple page for my shop'), 'visual');
  assert.equal(websiteMode('create a website for my bakery'), 'ask');
});

test('recognises pasted code and keeps the request separate', () => {
  const js = pastedCode('please fix this\n\nfunction add(a, b) {\n  return a - b;\n}\nconsole.log(add(1, 2));');
  assert.equal(js.file, 'index.js'); assert.equal(js.ask, 'please fix this'); assert.match(js.code, /^function add/);
  const py = pastedCode('Why does this fail?\n```python\ndef f(x):\n    return x + 1\nprint(f("a"))\n```');
  assert.equal(py.file, 'main.py'); assert.equal(py.runtime, 'python'); assert.equal(py.ask, 'Why does this fail?');
  assert.equal(pastedCode('<!DOCTYPE html>\n<html>\n<body><button>Hi</button>\n</body></html>').file, 'index.html');
  assert.equal(pastedCode('#include <iostream>\nint main() {\n  return 0;\n}').file, 'main.cpp');
  for (const t of ['Build a todo app', 'Make a website for my pet clinic.\nIt should have booking.\nUse warm colours.', 'Create a game (with coins) and a score']) assert.equal(pastedCode(t), null, t);
});

test('plans are cleaned: safe paths, no media files, an entry page', () => {
  const p = normalizePlan({ name: 'X', files: [{ path: './js/a.js', purpose: 'a' }, { path: '../evil.js' }, { path: 'hero.png' }, { path: 'js/a.js' }, null] }, 'x');
  assert.deepEqual(p.files.map((f) => f.path), ['index.html', 'js/a.js']);
  assert.equal(normalizePlan(null, 'a python script').files.at(-1).path, 'test_logic.py');
  assert.equal(normalizePlan(null, 'todo app').files.length, 5);
});

test('small projects take one step, larger ones two files at a time', () => {
  const f = (n) => Array.from({ length: n }, (_, i) => ({ path: `f${i}.js`, needs: [] }));
  assert.deepEqual([0, 4, 5, 9].map((n) => buildSteps(f(n)).length), [0, 1, 3, 5]);
  assert.equal(buildSteps(f(4), 8).length, 2); // resuming a large project stays in small steps
});

test('each step sees the request, the plan and what is already written', () => {
  const plan = normalizePlan({ name: 'Mall', kind: 'website', look: 'brass and walnut', files: [{ path: 'cart.js', exports: 'total(cart)' }, { path: 'index.html' }, { path: 'main.js', needs: ['cart.js'] }] }, 'mall');
  const t = stepPrompt({ request: 'my mall', qa: '- Mood? → calm', plan, step: [plan.files[2]], index: 2, total: 2, files: { 'cart.js': 'export const total = 1;' } });
  for (const x of ['my mall', 'calm', 'brass and walnut', 'export const total = 1;', 'total(cart)', 'Website rules']) assert.ok(t.includes(x), x);
  assert.match(t.split('=== Now write ONLY ===')[1], /main\.js/);
  assert.ok(!/cart\.js/.test(t.split('=== Now write ONLY ===')[1]));
});

test('large projects send outlines instead of dropping files', () => {
  const files = { 'big.js': `export function hello(a) {\n${'  x();\n'.repeat(9000)}}`, 'need.js': 'export const n = 1;', 'a.css': '.card { color: red } #top { --c: 1 }' };
  const c = stepContext(files, [{ path: 'main.js', needs: ['need.js'] }]);
  assert.ok(c.includes('export const n = 1;') && c.includes('big.js (outline only)') && c.includes('export function hello(a)'));
  assert.ok(c.length < 5000);
  assert.match(outline('a.css', files['a.css']), /\.card.*#top/);
});

test('exported projects say where npm packages come from', () => {
  const out = withImportMap({ 'index.html': '<html><head></head></html>', 'm.js': "import * as T from 'three';\nimport { O } from 'three/addons/O.js';\nimport './x.js';\nconst s = 'import \"no\"';" }, { three: '^0.170.0' });
  const map = JSON.parse(out['index.html'].match(/importmap">(.*?)<\/script>/)[1]).imports;
  assert.equal(map.three, 'https://esm.sh/three@0.170.0');
  assert.equal(map['three/addons/O.js'], 'https://esm.sh/three@0.170.0/addons/O.js');
  assert.ok(!Object.keys(map).some((k) => k.startsWith('.')));
  const plain = { 'index.html': '<html></html>', 'a.js': "import './b.js';" };
  assert.equal(withImportMap(plain), plain);
});

test('click-test results become problems', () => {
  const sev = (r) => smokeProblems({ blank: false, tested: 0, dead: [], overflow: 0, ...r }, 'index.html').map((p) => p.severity);
  assert.deepEqual(sev({ blank: true }), ['error']);
  assert.deepEqual(sev({ tested: 26, dead: Array(26).fill('7') }), ['error']);
  assert.deepEqual(sev({ tested: 10, dead: ['⌫'] }), ['warning']);
  assert.deepEqual(sev({ tested: 5 }), []);
  assert.deepEqual(smokeProblems({ timeout: true }), []);
});
