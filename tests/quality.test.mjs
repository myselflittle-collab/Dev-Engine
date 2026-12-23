import test from 'node:test';
import assert from 'node:assert/strict';
import { chatComplete, splitUnfinished, stripEdits, parseEdits, explainAIError } from '../js/ai.js';
import { staticChecks } from '../js/runner.js';
import { generateSite, detectKind, extractTopic } from '../js/sitegen.js';
import { parseBrief, siteFromBrief } from '../js/sitebrief.js';
import { renderSite, exportDocument } from '../js/siterender.js';

const settings = { ai: { provider: 'openai', apiKey: 'k', model: 'm' } };
const answer = (text, extra = '') => new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n${extra}`, { headers: { 'content-type': 'text/event-stream' } });
const file = (p, c) => `<<<FILE ${p}\n${c}\n>>>\n`;

test('a cut-off answer is continued until every file is complete', async (t) => {
  const bodies = [];
  const replies = [`Building.\n${file('index.html', '<p>')}<<<FILE app.js\nconst a = `, file('app.js', 'const a = 1;')];
  t.mock.method(globalThis, 'fetch', async (u, o) => { bodies.push(JSON.parse(o.body)); return answer(replies.shift()); });
  const r = await chatComplete(settings, [{ role: 'user', content: 'go' }]);
  assert.equal(r.incomplete, null);
  assert.deepEqual(parseEdits(r.text).map((e) => [e.path, e.content]), [['index.html', '<p>\n'], ['app.js', 'const a = 1;\n']]);
  assert.match(bodies[1].messages.at(-1).content, /while writing app\.js.*do not repeat: index\.html/s);
});

test('running out of allowance keeps finished files and says it is incomplete', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => answer(`${file('index.html', '<p>')}<<<FILE app.js\n/**`, 'data: {"error":{"message":"You ran out of limits"}}\n'));
  const r = await chatComplete(settings, []);
  assert.equal(r.incomplete.path, 'app.js');
  assert.match(r.incomplete.reason, /allowance is used up/);
  assert.deepEqual(parseEdits(r.text).map((e) => e.path), ['index.html']);
});

test('unfinished code is not shown as chat text, and unclosed files are not merged', () => {
  assert.equal(stripEdits(`Hello.\n${file('a.js', '1')}<<<FILE app.js\n/** half`), 'Hello.');
  assert.deepEqual(parseEdits('<<<FILE a.js\n1\n<<<FILE b.js\n2\n>>>').map((e) => [e.path, e.content]), [['a.js', '1\n'], ['b.js', '2\n']]);
  assert.equal(splitUnfinished('<<<EDIT a.js\n<<<<<<< SEARCH\nx\n=======\ny\n>>>>>>> REPLACE\n>>>').path, null);
  assert.equal(explainAIError('API 500: oops'), 'API 500: oops');
});

test('a page whose script is missing is an error, not a warning', () => {
  const sev = (files) => staticChecks(files).map((p) => p.severity);
  assert.deepEqual(sev({ 'index.html': '<script type="module" src="app.js"></script>' }), ['error']);
  assert.deepEqual(sev({ 'index.html': '<a href="later.html">x</a>' }), ['warning']);
  assert.deepEqual(sev({ 'app.js': "import { a } from './logic.js';" }), ['error']);
  assert.deepEqual(sev({ 'app.js': "import { a } from './logic.js';\nimport 'react';", 'logic.js': '' }), []);
});

test('templates follow the subject, look and sections in the prompt', () => {
  const a = generateSite('create a website about ancient temples of Odisha in a paper style');
  const b = generateSite('make a blue website for my chess club with a video');
  assert.equal(extractTopic('create a website about ancient temples of Odisha in a paper style'), 'ancient temples of Odisha');
  const title = (s) => s.sections.find((x) => x.type === 'hero').elements.find((e) => e.kind === 'heading').props.text;
  assert.equal(title(a), 'Ancient temples of Odisha'); assert.equal(title(b), 'Chess club');
  assert.equal(a.theme.bg, '#f6edd9'); assert.equal(b.theme.primary, '#2563eb');
  assert.ok(b.sections.some((s) => s.type === 'video'));
  assert.equal(detectKind('website for my team'), 'business'); // not "tea"
  assert.ok(!JSON.stringify(a).includes('picsum'));
});

const brief = {
  name: 'Temple Trails', emoji: '🛕', theme: { primary: '#8a4b2a', accent: '#e0a84c', bg: '#fdf6e6', text: '#fefefe', font: 'Lora', headingFont: 'Evil Font;}', radius: 99 },
  hero: { layout: 'center', headline: 'Stone, story and sea', sub: 'Walk through a thousand years.', button: 'Explore' },
  sections: [{ type: 'cards', menu: 'Temples', title: 'Where to go', items: [{ icon: '🌞', title: 'Konark', text: 'Sun Temple' }] }, { type: 'steps', menu: 'Plan', title: 'Plan a visit', items: [{ title: 'Pick a season', text: 'x' }] }, { type: 'gallery', menu: 'Art', title: 'Art', items: [{ icon: '🐘', title: '<b>Carvings</b>' }] }, { type: 'text', title: 'History', text: 'Long ago' }],
};

test('an AI brief becomes a safe, readable, working site', () => {
  const s = siteFromBrief(parseBrief('Sure! ' + JSON.stringify(brief)), 'a website about temples');
  assert.equal(s.name, 'Temple Trails');
  assert.equal(s.theme.text, '#18181b'); // white text on a light page was corrected
  assert.equal(s.theme.radius, 32);
  assert.notEqual(s.theme.headingFont, brief.theme.headingFont);
  const { body } = renderSite(s);
  for (const x of ['Stone, story and sea', 'Konark', 'Pick a season', 'History']) assert.ok(body.includes(x), x);
  assert.ok(!body.includes('<b>Carvings'));
  for (const l of s.sections[0].elements[0].props.links) assert.ok(body.includes(`id="${l.href.slice(1)}"`), l.href); // menu links work
  assert.match(exportDocument(s).html, /Temple Trails/);
  assert.throws(() => parseBrief('{"hero":{"headline":"x"},"sections":['), /incomplete/);
});
