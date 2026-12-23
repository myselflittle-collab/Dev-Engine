// The Agent's planning brain: decides how to build a request, splits it into files and small steps,
// and writes the instruction for each step. Pure functions only, so all of it can be unit-tested.

const WORKING = /\b(3-?d|three\.?js|webgl|scroll(ing|ytelling)?|parallax|immersive|cinematic|heav(y|ily)|animated|animations?|interactive|cart|checkout|wish ?list|filters?|search|booking|appointments?|login|sign ?up|dashboard|multi-?page|pages|e-?commerce|online (store|shop)|shopping|mall|configurator|calculator|quiz|chat ?bot|walk ?through|tour|particles?|physics)\b/i;
const VISUAL = /\b(drag|editor|editable|visual builder|simple|basic|quick|one[- ]page|template)\b/i;

/** 'code' = the Agent writes a full website; 'visual' = drag-and-edit builder; 'ask' = let the person choose. */
export function websiteMode(text) {
  const code = WORKING.test(text) || text.length > 350; const visual = VISUAL.test(text);
  return code && !visual ? 'code' : visual && !code ? 'visual' : 'ask';
}

/** First GitHub repository mentioned in the text, to use as a reference. */
export function repoIn(text) {
  const m = String(text).match(/https?:\/\/github\.com\/[\w.-]+\/[\w.-]+[^\s,)"']*/i);
  return m ? m[0].replace(/[.]+$/, '') : null;
}

const LANGS = [
  ['html', 'index.html', 'web', /<!doctype html|<html[\s>]|<body[\s>]|<\/(div|button|script)>/i],
  ['python', 'main.py', 'python', /^\s*(def \w+\(.*\).*:|from \w[\w.]* import |import \w+\s*$|if __name__|print\(.*\)\s*$|class \w+.*:\s*$)/m],
  ['cpp', 'main.cpp', 'server', /#include\s*<(iostream|vector|string|bits)/], ['c', 'main.c', 'server', /#include\s*<\w+\.h>/],
  ['java', 'Main.java', 'server', /public\s+(static|class)\s/], ['go', 'main.go', 'server', /^package main/m], ['rust', 'main.rs', 'server', /^fn main\(\)/m],
  ['typescript', 'index.ts', 'node', /^\s*(interface \w+ \{|type \w+ =|(const|let|function).*: (string|number|boolean)\b)/m],
  ['node', 'index.js', 'node', /\b(const|let|var) \w+\s*=|function\s*\w*\s*\(|=>\s*[{(\w]|console\.log\(/],
];

/** Code pasted into the prompt → { file, runtime, template, code, ask } or null. */
export function pastedCode(text) {
  const src = String(text).replace(/\r/g, '');
  const fence = src.match(/```([\w+#-]*)\n([\s\S]*?)```/);
  let code; let ask;
  if (fence) { code = fence[2]; ask = src.replace(fence[0], '').trim(); } else {
    const lines = src.split('\n');
    const isCode = (l) => /[;{}]\s*$|^\s*(def|class|import|from|for|while|if|return|print|const|let|var|function|#include|public|<\/?[a-z!])\b|^\s*<\/?[a-z!]|=>|\w\(.*\)\s*$|^\s+\S.*[=(]/i.test(l);
    const first = lines.findIndex(isCode);
    if (first < 0 || lines.filter(isCode).length < 3) return null;
    let last = lines.length - 1; while (last > first && !isCode(lines[last])) last--;
    code = lines.slice(first, last + 1).join('\n');
    ask = [...lines.slice(0, first), ...lines.slice(last + 1)].join('\n').trim();
  }
  const tag = fence ? { py: 'python', js: 'node', javascript: 'node', ts: 'typescript', 'c++': 'cpp' }[fence[1].toLowerCase()] || fence[1].toLowerCase() : '';
  const lang = LANGS.find((l) => l[0] === tag) || LANGS.find((l) => l[3].test(code));
  if (!lang) return null;
  return { file: lang[1], runtime: lang[2], template: { web: 'html' }[lang[2]] || lang[0], code: code.replace(/^\n+/, '').trimEnd() + '\n', ask: ask || 'Find and fix every bug in this code.' };
}

export const questionsPrompt = (request, reference) => `A user asked a coding agent (like Replit Agent) to build:
"""${request}"""
${reference ? 'They gave a reference project, so do not ask what it looks like.\n' : ''}List at most 3 short clarifying questions whose answers would really change what gets built (style, features, content). If the request names a project, brand or product you do not know, ask what it does and how it should feel. Each question needs 2-4 short suggested answers. If the request is already clear, return an empty list.
JSON: {"questions":[{"q":"...","options":["...","..."]}]}`;

export const planPrompt = (request, qa, reference) => `Plan this project for a coding agent that writes files in small steps.
Request:
"""${request}"""
${qa ? `User answers:\n${qa}\n` : ''}${reference ? `Reference project to learn style and structure from (do not copy its name or text unless asked):\n${reference}\n` : ''}
Use a browser project (HTML/CSS/JavaScript modules, no build step) unless the user asked for Python.
Choose the number of files by difficulty: 4-5 for a small tool, 6-12 for a game, shop, 3D scene or rich website. Each file must stay under about 250 lines, so split large features (data, state, drawing, each big section) into their own modules. List files in the order they should be written: shared logic and data first, then index.html, style files, feature modules, the main script that connects them, and tests last.
Put rules that can be tested (calculation, cart totals, collisions, scoring) in modules that do not touch the page. Modules must not import each other in a circle.
JSON:
{"name":"short name","kind":"website"|"app"|"game"|"tool"|"script","summary":"1-2 sentences","stack":"web"|"python",
"look":"exact art direction for this subject: 4-6 hex colours with roles, fonts, shapes, textures, and what moves and when",
"features":["5-10 concrete things a user can do or see"],
"files":[{"path":"cart.js","purpose":"what it contains","exports":"addItem(cart, product), total(cart)","needs":["products.js"]}],
"checks":["3-6 actions a user will try, with the expected result"]}`;

const okPath = (p) => typeof p === 'string' && /^[\w@.-]+(\/[\w@.-]+)*\.\w+$/.test(p) && !p.split('/').includes('..');
const list = (v, n) => (Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && x.trim()).slice(0, n);

/** Make any AI plan safe and complete. */
export function normalizePlan(raw, request) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const stack = r.stack === 'python' || (!r.stack && /\bpython\b/i.test(request)) ? 'python' : 'web';
  const seen = new Set();
  let files = (Array.isArray(r.files) ? r.files : [])
    .map((f) => (f && typeof f === 'object' ? { path: String(f.path || '').replace(/^\.?\//, ''), purpose: String(f.purpose || ''), exports: String(f.exports || ''), needs: list(f.needs, 12) } : {}))
    .filter((f) => okPath(f.path) && !/\.(png|jpe?g|gif|webp|mp[34]|glb|woff2?)$/i.test(f.path) && !seen.has(f.path) && seen.add(f.path)).slice(0, 16);
  const has = (p) => files.some((f) => f.path === p);
  if (!files.length) {
    files = stack === 'python'
      ? [{ path: 'logic.py', purpose: 'core logic' }, { path: 'main.py', purpose: 'entry point' }, { path: 'test_logic.py', purpose: 'pytest tests' }]
      : [{ path: 'logic.js', purpose: 'pure logic, exported' }, { path: 'index.html', purpose: 'page' }, { path: 'style.css', purpose: 'all styles' }, { path: 'app.js', purpose: 'connects page and logic' }, { path: 'logic.test.js', purpose: 'tests' }];
  }
  if (stack === 'web' && !has('index.html') && !files.some((f) => f.path === 'index.html')) files.unshift({ path: 'index.html', purpose: 'page that loads every style and the main script' });
  if (stack === 'python' && !files.some((f) => f.path === 'main.py')) files.push({ path: 'main.py', purpose: 'entry point' });
  files = files.map((f) => ({ exports: '', needs: [], ...f }));
  return { name: String(r.name || 'My App').slice(0, 40), kind: String(r.kind || 'app'), summary: String(r.summary || request).slice(0, 400), stack, look: String(r.look || '').slice(0, 1200), features: list(r.features, 12).length ? list(r.features, 12) : [request.slice(0, 200)], files, checks: list(r.checks, 8) };
}

/** Split the remaining files into small steps. Small projects are written in one step to save AI usage. */
export function buildSteps(files, planned = files.length) {
  if (planned <= 4) return files.length ? [files] : [];
  const steps = [];
  for (let i = 0; i < files.length; i += 2) steps.push(files.slice(i, i + 2));
  return steps;
}

/** Names a file offers to others, for when its full text would not fit. */
export function outline(path, text) {
  let out;
  if (/\.(css|scss)$/.test(path)) out = 'selectors: ' + [...new Set(text.match(/[.#][A-Za-z][\w-]*(?=[^{};]*\{)|--[\w-]+(?=\s*:)/g) || [])].join(' ');
  else if (/\.html?$/.test(path)) out = 'ids/classes: ' + [...new Set([...text.matchAll(/\b(id|class)="([^"]+)"/g)].map((m) => (m[1] === 'id' ? '#' : '.') + m[2]))].join(' ');
  else out = text.split('\n').filter((l) => /^\s*(export\b|import\b|class |def |async def |(async )?function |from )/.test(l)).map((l) => l.trim().slice(0, 160)).join('\n');
  return out.slice(0, 2500);
}

/** Existing files for one step: everything if it fits, otherwise the needed files in full and outlines of the rest. */
export function stepContext(files, step, limit = 40000) {
  const paths = Object.keys(files);
  const all = paths.reduce((n, p) => n + files[p].length, 0) <= limit;
  const needed = new Set(step.flatMap((f) => [f.path, ...f.needs]));
  let used = 0;
  return paths.sort((a, b) => needed.has(b) - needed.has(a)).map((p) => {
    const full = all || (needed.has(p) && used + files[p].length <= limit);
    if (full) used += files[p].length;
    return full ? `--- ${p} ---\n${files[p]}` : `--- ${p} (outline only) ---\n${outline(p, files[p])}`;
  }).join('\n\n');
}

const WEB_RULES = `Runtime rules:
- Plain HTML, CSS and JavaScript modules; no build step. index.html loads the styles and one <script type="module">.
- npm packages can be imported by bare name (for example 'three', 'three/addons/controls/OrbitControls.js', 'gsap'). Use one only when it clearly helps.
- There are no image, sound or 3D model files. Draw visuals with CSS, inline SVG, canvas or three.js geometry; make sounds with WebAudio after the first tap. Never link to files that do not exist.
- Attach events with addEventListener in modules; inline onclick="" cannot see module functions.
- Everything must work by touch and mouse on a 390px phone and on a desktop. No sideways scrolling.`;
const KIND_RULES = {
  website: `Website rules:
- Design it for this exact subject. Follow the art direction; avoid the generic look of a centred headline, two buttons and three equal cards.
- Write real, specific copy. Do not invent reviews, awards, statistics, addresses or phone numbers: use [square brackets] where the owner must fill something in.
- Every link, button and form must do something real (scroll, open, filter, add to cart, validate and confirm).
- Animate with purpose: one strong scroll or 3D moment, smaller reveals elsewhere. Content must stay visible if a script fails, and respect prefers-reduced-motion.
- For 3D: cap devicePixelRatio at 2, handle resize, pause when hidden, and show a readable fallback if WebGL is missing.`,
  game: `Game rules:
- Include a start screen, score, game over and restart. Add on-screen touch controls and keyboard controls.
- Move things by elapsed time, not by frame, and cap long frames. Keep rules and collisions in the testable module.
- Give feedback for every action: movement easing, particles, sound with a mute button.`,
  app: `App rules:
- Every visible button must work. Show helpful empty, error and success states. Save the user's data in localStorage inside try/catch.`,
};

export function stepPrompt({ request, qa, plan, step, index, total, files }) {
  const rules = plan.stack === 'python' ? 'Runtime rules:\n- Python 3 in the browser (Pyodide): no threads, sockets or desktop windows. main.py is the entry point; tests are pytest files named test_*.py.' : `${WEB_RULES}\n${KIND_RULES[plan.kind] || KIND_RULES.app}`;
  const ctx = stepContext(files, step);
  return `You are building "${plan.name}" step by step. This is step ${index} of ${total}.
Original request:
"""${request}"""
${qa ? `User answers:\n${qa}\n` : ''}Summary: ${plan.summary}
${plan.look ? `Art direction: ${plan.look}\n` : ''}Features:\n${plan.features.map((f) => '- ' + f).join('\n')}
${plan.checks.length ? `The user will check:\n${plan.checks.map((c) => '- ' + c).join('\n')}\n` : ''}
All files in the plan:
${plan.files.map((f) => `- ${f.path}: ${f.purpose}${f.exports ? ` | exports: ${f.exports}` : ''}${f.needs.length ? ` | uses: ${f.needs.join(', ')}` : ''}`).join('\n')}

${rules}
- No placeholder code, no TODOs. Tests use Jest style (describe/test/expect) in *.test.js.

${ctx ? `Files already written (use their exact names, ids, classes and exports):\n${ctx}\n` : ''}
=== Now write ONLY ===
${step.map((f) => `- ${f.path}: ${f.purpose}`).join('\n')}
Return each one complete in a FILE block. If a finished file needs a small correction to fit, add an EDIT block for it.`;
}

/** For exported projects: tell the browser where bare npm imports come from, so the site also works outside Dev Engine. */
export function withImportMap(files, packages = {}, cdn = 'https://esm.sh') {
  const imports = {};
  for (const [p, c] of Object.entries(files)) {
    if (typeof c !== 'string' || !/\.(m?js|html?)$/.test(p) || /\.(test|spec)\./.test(p)) continue;
    for (const m of c.matchAll(/(?:^|[\s;>}])(?:import|export)\s*(?:[\w*{}\s,$]+?\s*from\s*)?["']([^"'\n]+)["']|\bimport\(\s*["']([^"'\n]+)["']\s*\)/g)) {
      const s = m[1] || m[2];
      if (!/^(@[\w.-]+\/)?[\w.-]+(\/[\w./-]+)?$/.test(s) || /^(node:|\.)/.test(s)) continue;
      const parts = s.split('/'); const name = s[0] === '@' ? parts.slice(0, 2).join('/') : parts[0];
      const v = String(packages[name] || '').replace(/^[\^~]/, '');
      imports[s] = `${cdn}/${name}${v && v !== 'latest' && v !== '*' ? '@' + v : ''}${s.slice(name.length)}`;
    }
  }
  if (!Object.keys(imports).length) return files;
  const tag = `<script type="importmap">${JSON.stringify({ imports })}</script>`;
  const out = { ...files };
  for (const [p, c] of Object.entries(files)) if (/\.html?$/.test(p) && typeof c === 'string' && !/type=["']importmap/.test(c)) out[p] = /<head[^>]*>/i.test(c) ? c.replace(/<head[^>]*>/i, (h) => h + '\n  ' + tag) : tag + c;
  return out;
}

/** Turn what the click-through test saw into problems the Agent can fix. */
export function smokeProblems(r, page) {
  if (!r || r.timeout) return [];
  const out = []; const add = (severity, message) => out.push({ file: page, severity, message, source: 'click test' });
  if (r.blank) add('error', 'The page opens but shows nothing: no text, picture or canvas is visible.');
  const names = r.dead.slice(0, 8).map((x) => `"${x}"`).join(', ');
  if (r.dead.length && (r.dead.length === r.tested || (r.tested >= 4 && r.dead.length > r.tested / 2))) add('error', `Clicking changes nothing for ${r.dead.length} of ${r.tested} buttons (${names}). Their event handlers are missing or not connected.`);
  else if (r.dead.length) add('warning', `These buttons did nothing in the click test: ${names}.`);
  if (r.overflow) add('warning', `The page is ${r.overflow}px wider than the screen, so it scrolls sideways.`);
  return out;
}
