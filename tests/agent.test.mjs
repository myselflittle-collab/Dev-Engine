import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEdits, resolveEdits, stripEdits, readSSE, chat } from '../js/ai.js';

const edit = (path, ...pairs) => `<<<EDIT ${path}\n${pairs.map(([a, b]) => `<<<<<<< SEARCH\n${a}=======\n${b}>>>>>>> REPLACE`).join('\n')}\n>>>`;
const stream = (...chunks) => new Response(new ReadableStream({ start(c) { const e = new TextEncoder(); chunks.forEach((x) => c.enqueue(typeof x === 'string' ? e.encode(x) : x)); c.close(); } }), { headers: { 'content-type': 'text/event-stream' } });

test('EDIT blocks change only the matched lines', () => {
  const files = { 'a.js': 'const a = 1;\nconst b = 2;\nconst c = 3;\n' };
  const reply = `Fixed it.\n${edit('a.js', ['const a = 1;\n', 'const a = 10;\n'], ['const c = 3;\n', ''])}\nDone.`;
  const r = resolveEdits(parseEdits(reply), files);
  assert.deepEqual(r.failures, []);
  assert.deepEqual(r.edits, [{ type: 'write', path: 'a.js', content: 'const a = 10;\nconst b = 2;\n' }]);
  assert.equal(stripEdits(reply).replace(/\s+/g, ' '), 'Fixed it. Done.');
});

test('replacement text is literal ($& is not special)', () => {
  const r = resolveEdits(parseEdits(edit('a.js', ['x\n', '"$&" + `$1`\n'])), { 'a.js': 'x\n' });
  assert.equal(r.edits[0].content, '"$&" + `$1`\n');
});

test('a file is never half-edited', () => {
  const files = { 'a.js': 'one\ntwo\ntwo\n' };
  for (const [bad, why] of [['two\n', /appears 2 times/], ['nope\n', /not found/]]) {
    const r = resolveEdits(parseEdits(edit('a.js', ['one\n', '1\n'], [bad, 'x\n'])), files);
    assert.deepEqual(r.edits, []);
    assert.match(r.failures[0].reason, why);
  }
  assert.match(resolveEdits(parseEdits(edit('gone.js', ['a\n', 'b\n'])), files).failures[0].reason, /does not exist/);
});

test('FILE, EDIT and DELETE work together in one reply', () => {
  const r = resolveEdits(parseEdits(`<<<FILE new.js\nlet v = 1;\n>>>\n${edit('new.js', ['let v = 1;\n', 'let v = 2;\n'])}\n<<<DELETE old.js>>>`), { 'old.js': '' });
  assert.deepEqual(r.edits, [{ type: 'write', path: 'new.js', content: 'let v = 2;\n' }, { type: 'delete', path: 'old.js' }]);
});

test('readSSE joins split characters, skips junk and reads a last line without a newline', async () => {
  const bytes = new TextEncoder().encode('data: {"t":"ଓଡ଼ିଆ"}\n');
  const got = [];
  await readSSE(stream(bytes.slice(0, 13), bytes.slice(13), 'data: {broken\n: ping\n', 'data: {"t":"end"}'), (e) => got.push(e.t));
  assert.deepEqual(got, ['ଓଡ଼ିଆ', 'end']);
});

test('Claude errors and cut-off answers are reported, not swallowed', async (t) => {
  const settings = { ai: { provider: 'anthropic', apiKey: 'test' } };
  const f = t.mock.method(globalThis, 'fetch', async () => stream('data: {"type":"error","error":{"message":"Overloaded"}}\n'));
  await assert.rejects(chat(settings, []), /Overloaded/);
  f.mock.mockImplementation(async () => stream('data: {"type":"content_block_delta","delta":{"text":"hi"}}\n', 'data: {"type":"message_delta","delta":{"stop_reason":"max_tokens"}}\n'));
  const notes = [];
  assert.equal(await chat(settings, [], { onNotice: (n) => notes.push(n) }), 'hi');
  assert.match(notes[0], /length limit/);
});
