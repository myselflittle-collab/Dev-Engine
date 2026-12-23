// AI Agent: talks to Anthropic or any OpenAI-compatible API (OpenAI, OpenRouter, Groq, Ollama…)
// using the user's own key. Keys stay in this browser's localStorage only.

import { outline } from './agentplan.js';

export const SYSTEM_PROMPT = `You are Dev Engine Agent, an expert software engineer inside a browser IDE (like Replit Agent).
You can read the user's project files and change them with the blocks below.

To create a file, or rewrite most of one, output its COMPLETE content:

<<<FILE path/to/file.ext
...the entire new file content...
>>>

To make a small change in an existing file, output only the changed parts:

<<<EDIT path/to/file.ext
<<<<<<< SEARCH
exact existing lines
=======
replacement lines
>>>>>>> REPLACE
>>>

Each SEARCH text must match the file exactly and appear in it only once (include a few surrounding lines). One EDIT block may hold several SEARCH/REPLACE pairs.

To delete a file output: <<<DELETE path/to/file.ext>>>

Rules:
- Prefer EDIT for small changes to large files; use FILE for new files and rewrites.
- Inside FILE blocks always output the full file, never partial snippets or "..." placeholders.
- Keep explanations short (a few sentences or bullets) before the file blocks.
- Fix the root cause of errors and failing tests. Do not delete or weaken tests to make them pass unless they are clearly wrong.
- Preserve the project's language, style and structure.
- The runtime: web projects run in an iframe webview; JavaScript/TypeScript runs in a Node-like browser sandbox (ESM imports of npm packages come from esm.sh); Python runs on Pyodide (no threads, no sockets); other languages need the Dev Engine backend.`;

/** AI providers. All except Anthropic use the OpenAI-compatible /chat/completions API. */
export const AI_PROVIDERS = {
  puter: { id: 'puter', label: 'Free AI (Puter)', icon: '⚡', desc: 'Claude/GPT/Gemini — no key, sign in once', model: 'claude-sonnet-4-6', baseUrl: '', keyUrl: 'https://puter.com', free: true, nokey: true, note: 'No API key needed. The first time, a Puter window asks you to sign in or create a free account; usage is covered by your own Puter account (free allowance).' },
  pollinations: { id: 'pollinations', label: 'Pollinations', icon: '🌸', desc: 'Free, no signup (slow, rate-limited)', model: 'openai', baseUrl: 'https://text.pollinations.ai/openai', keyUrl: 'https://pollinations.ai', free: true, nokey: true, note: 'No signup. Anonymous use is rate-limited (about 1 request every 15 s) and quality is lower — good as a backup.' },
  anthropic: { id: 'anthropic', label: 'Claude', icon: '🟠', desc: 'Anthropic — best for coding', model: 'claude-sonnet-5-6', baseUrl: '', keyUrl: 'https://console.anthropic.com/settings/keys' },
  openai: { id: 'openai', label: 'ChatGPT', icon: '🟢', desc: 'OpenAI GPT models', model: 'gpt-5.4-mini', baseUrl: 'https://api.openai.com/v1', keyUrl: 'https://platform.openai.com/api-keys' },
  gemini: { id: 'gemini', label: 'Gemini', icon: '🔵', desc: 'Google — free key, no card', model: 'gemini-2.5-flash', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', keyUrl: 'https://aistudio.google.com/apikey', free: true, note: 'Google AI Studio gives a free Gemini key (no credit card). Free-tier prompts may be used by Google to improve products.' },
  groq: { id: 'groq', label: 'Groq', icon: '⚡', desc: 'Very fast open models', model: 'openai/gpt-oss-120b', baseUrl: 'https://api.groq.com/openai/v1', keyUrl: 'https://console.groq.com/keys', free: true, note: 'Groq has a free tier with rate limits (no credit card).' },
  openrouter: { id: 'openrouter', label: 'OpenRouter', icon: '🌐', desc: '300+ models, some free', model: 'openai/gpt-oss-120b:free', baseUrl: 'https://openrouter.ai/api/v1', keyUrl: 'https://openrouter.ai/keys', free: true, note: 'Models ending in “:free” cost nothing (daily limits apply).' },
  deepseek: { id: 'deepseek', label: 'DeepSeek', icon: '🐋', desc: 'Low-cost coding models', model: 'deepseek-chat', baseUrl: 'https://api.deepseek.com/v1', keyUrl: 'https://platform.deepseek.com/api_keys' },
  mistral: { id: 'mistral', label: 'Mistral', icon: '🌬️', desc: 'Mistral AI models', model: 'mistral-small-latest', baseUrl: 'https://api.mistral.ai/v1', keyUrl: 'https://console.mistral.ai/api-keys' },
  ollama: { id: 'ollama', label: 'Ollama', icon: '🦙', desc: 'Free, runs on your PC', model: 'qwen2.5-coder', baseUrl: 'http://localhost:11434/v1', keyUrl: 'https://ollama.com/download', free: true, note: 'Runs on your own computer (not on iPad). Start it with OLLAMA_ORIGINS=* ollama serve.' },
  custom: { id: 'custom', label: 'Other', icon: '🔧', desc: 'Any OpenAI-compatible API', model: '', baseUrl: 'https://', keyUrl: '' },
};

export function aiReady(settings) {
  const ai = (settings && settings.ai) || {};
  return !!(ai.apiKey || ai.provider === 'ollama' || (AI_PROVIDERS[ai.provider] && AI_PROVIDERS[ai.provider].nokey));
}

const FILE_BLOCK = /<<<FILE\s+([^\n]+?)\s*\n([\s\S]*?)\n?>>>(?=\s*(?:\n|$|<<<))/g;
const EDIT_BLOCK = '<<<EDIT[ \\t]+([^\\n]+?)[ \\t]*\\n([\\s\\S]*?)\\n>>>[ \\t]*(?=\\n|$)';

/** Models sometimes forget the closing >>> before the next block; add it so two files are never merged. */
function closeBlocks(text) {
  let open = false;
  return String(text).split('\n').map((l) => {
    const starts = /^<<<(FILE|EDIT)\s+\S/.test(l);
    const fix = open && (starts || /^<<<DELETE\s+\S/.test(l)) ? '>>>\n' : '';
    if (starts) open = true; else if (fix || /(^|[^>])>>>\s*$/.test(l)) open = false;
    return fix + l;
  }).join('\n');
}

/** Split a reply at a file block that never finished: { done, path } (path is null when nothing is cut off). */
export function splitUnfinished(raw) {
  const text = closeBlocks(raw);
  const blank = (m) => ' '.repeat(m.length);
  const rest = text.replace(FILE_BLOCK, blank).replace(new RegExp(EDIT_BLOCK, 'g'), blank);
  const m = rest.match(/<<<(?:FILE|EDIT)\s+([^\n]+)/);
  return m ? { done: text.slice(0, m.index), path: m[1].trim().replace(/^\.?\//, '') } : { done: text, path: null };
}

/** Parse <<<FILE ...>>>, <<<EDIT ...>>> and <<<DELETE ...>>> blocks from model output. */
export function parseEdits(raw) {
  const text = closeBlocks(raw);
  const edits = [];
  const re = /<<<FILE\s+([^\n]+?)\s*\n([\s\S]*?)\n?>>>(?=\s*(?:\n|$|<<<))/g;
  let m;
  while ((m = re.exec(text))) {
    let content = m[2];
    // tolerate models that wrap content in a markdown fence
    const fence = content.match(/^```[\w-]*\n([\s\S]*?)\n```\s*$/);
    if (fence) content = fence[1];
    edits.push({ type: 'write', path: m[1].trim().replace(/^\.?\//, ''), content: content.endsWith('\n') ? content : content + '\n' });
  }
  const ed = new RegExp(EDIT_BLOCK, 'g');
  while ((m = ed.exec(text))) {
    const changes = [...m[2].matchAll(/^<{7} SEARCH[ \t]*\n([\s\S]*?)^={7}[ \t]*\n([\s\S]*?)^>{7} REPLACE[ \t]*$/gm)].map((c) => ({ search: c[1], replace: c[2] }));
    edits.push({ type: 'edit', path: m[1].trim().replace(/^\.?\//, ''), changes });
  }
  const del = /<<<DELETE\s+([^\n>]+?)\s*>>>/g;
  while ((m = del.exec(text))) edits.push({ type: 'delete', path: m[1].trim().replace(/^\.?\//, '') });
  return edits;
}

/**
 * Turn 'edit' items into full-file 'write' items using the current files.
 * A file is changed only if every one of its SEARCH texts matches exactly once, so a file is never half-edited.
 * Returns { edits, failures: [{ path, reason }] }.
 */
export function resolveEdits(edits, files) {
  const now = { ...files };
  const out = new Map();
  const failures = [];
  // whole-file writes first, then edits on top, then deletes
  for (const e of edits) if (e.type === 'write') { now[e.path] = e.content; out.set(e.path, e); }
  for (const e of edits) {
    if (e.type !== 'edit') continue;
    const fail = (reason) => failures.push({ path: e.path, reason });
    if (!Object.hasOwn(now, e.path)) { fail('the file does not exist'); continue; }
    if (!e.changes.length) { fail('no SEARCH/REPLACE pair was found'); continue; }
    let text = now[e.path];
    let reason = '';
    for (const c of e.changes) {
      const n = c.search ? text.split(c.search).length - 1 : 0;
      if (n !== 1) { reason = n ? `a SEARCH text appears ${n} times` : 'a SEARCH text was not found'; break; }
      const at = text.indexOf(c.search);
      text = text.slice(0, at) + c.replace + text.slice(at + c.search.length);
    }
    if (reason) { fail(reason); continue; }
    now[e.path] = text;
    out.set(e.path, { type: 'write', path: e.path, content: text });
  }
  for (const e of edits) if (e.type === 'delete') out.set(e.path, e);
  return { edits: [...out.values()], failures };
}

/** Text without the file blocks (for display). */
export function stripEdits(text) {
  return splitUnfinished(text).done
    .replace(/<<<FILE\s+([^\n]+?)\s*\n[\s\S]*?\n?>>>(?=\s*(?:\n|$|<<<))/g, '')
    .replace(new RegExp(EDIT_BLOCK, 'g'), '')
    .replace(/<<<DELETE\s+[^\n>]+?\s*>>>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Line-level diff stats. */
export function diffStats(a = '', b = '') {
  const A = a.split('\n'); const B = b.split('\n');
  const count = (arr) => arr.reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map());
  const ca = count(A); const cb = count(B);
  let add = 0; let del = 0;
  for (const [l, n] of cb) add += Math.max(0, n - (ca.get(l) || 0));
  for (const [l, n] of ca) del += Math.max(0, n - (cb.get(l) || 0));
  return { add, del };
}

/** Build the project context sent with each request (size-limited). */
export function projectContext(project, { activeFile, problems = [], consoleText = '', testText = '' } = {}) {
  const LIMIT = 60000;
  let used = 0;
  const parts = [`Project "${project.name}" — runtime: ${project.runtime}`];
  parts.push('Files:\n' + Object.keys(project.files).map((f) => '- ' + f).join('\n'));
  const rank = (f) => (problems.some((p) => p.file === f) ? 0 : f === activeFile ? 1 : 2); // files with problems first
  const order = Object.keys(project.files).sort((a, b) => rank(a) - rank(b));
  for (const f of order) {
    const c = project.files[f];
    if (used + c.length > LIMIT) { parts.push(`--- ${f} (outline only, too large) ---\n${outline(f, c)}`); continue; }
    used += c.length;
    parts.push(`--- ${f} ---\n${c}`);
  }
  if (activeFile) parts.push(`The user currently has "${activeFile}" open.`);
  if (problems.length) parts.push('Current problems:\n' + problems.slice(0, 40).map((p) => `- [${p.severity}] ${p.file || ''}${p.line ? ':' + p.line : ''} ${p.message}`).join('\n'));
  if (consoleText) parts.push('Recent console/run output:\n' + consoleText.slice(-4000));
  if (testText) parts.push('Latest test results:\n' + testText.slice(-6000));
  return parts.join('\n\n');
}

/**
 * Call the configured model. messages: [{role:'user'|'assistant', content}]
 * onToken(textSoFar) is called as the response streams in.
 */
export async function chat(settings, messages, { onToken = () => {}, ...opts } = {}) {
  let partial = '';
  try {
    return await send(settings, messages, { ...opts, onToken: (t) => { partial = t; onToken(t); } });
  } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    const err = new Error(explainAIError((e && e.message) || String(e)));
    err.partial = partial; // what was written before it failed is still useful
    throw err;
  }
}

/** Say what a usage-limit error means and what to do about it. */
export function explainAIError(msg) {
  if (/insufficient|out of (credit|limit|usage)|ran out|run out|low balance|\bbalance\b|quota|usage.?limit|credit|funds|\b402\b/i.test(msg)) return `Your AI allowance is used up. This limit belongs to the AI service you are connected to, not to Dev Engine. Tap 🔌 Connect AI to use another one (Gemini and Groq have free keys), or wait until your allowance renews.\n\nDetails: ${msg}`;
  if (/\b429\b|rate.?limit|too many requests/i.test(msg)) return `The AI is getting too many requests. Wait a minute and try again, or connect another AI.\n\nDetails: ${msg}`;
  return msg;
}

/**
 * Like chat(), but if the answer is cut off, asks for the rest.
 * Returns { text, incomplete } — text holds only finished blocks; incomplete is null or { path, reason }.
 */
export async function chatComplete(settings, messages, { onToken = () => {}, onContinue = () => {}, maxContinues = 4, ...opts } = {}) {
  let acc = '';
  let msgs = messages;
  for (let i = 0; ; i++) {
    let part; let error = null; let cut = false;
    try {
      part = await chat(settings, msgs, { ...opts, onToken: (t) => onToken(acc + t), onNotice: () => { cut = true; } });
    } catch (e) {
      if (e.name === 'AbortError' || (!e.partial && !acc)) throw e;
      part = e.partial || ''; error = e;
    }
    const { done, path } = splitUnfinished(part);
    acc += done + (done.endsWith('\n') ? '' : '\n');
    if (error) return { text: acc, incomplete: { path, reason: error.message } };
    if (!path && !cut) return { text: acc, incomplete: null };
    if (i >= maxContinues) return { text: acc, incomplete: { path, reason: 'The AI kept reaching its length limit.' } };
    onContinue(path);
    const finished = [...new Set(parseEdits(acc).map((e) => e.path))];
    msgs = [...messages, { role: 'assistant', content: acc.trim() || '(My answer was cut off.)' }, { role: 'user', content: `Your answer was cut off${path ? ` while writing ${path}, and that part was lost. Send ${path} again, complete from its first line` : ''}. Then send everything still missing.${finished.length ? ` Already received, do not repeat: ${finished.join(', ')}.` : ''} If a file is long, split it into smaller files. Use the same block format and no introduction.` }];
  }
}

async function send(settings, messages, { system = SYSTEM_PROMPT, onToken = () => {}, onNotice = () => {}, signal } = {}) {
  const ai = settings.ai || {};
  if (!aiReady(settings)) throw new Error('No AI connected. Tap 🔌 Connect AI.');
  if (ai.provider === 'puter') return puterChat(ai, messages, system, onToken, signal);
  if (ai.provider === 'anthropic') return anthropic(ai, messages, system, onToken, signal, onNotice);
  return openaiCompat(ai, messages, system, onToken, signal, onNotice);
}

/** Read a server-sent-event stream. Errors thrown by onEvent reach the caller; malformed lines are skipped. */
export async function readSSE(res, onEvent) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const handle = (raw) => { // returns true when the stream says it is finished
    const line = raw.trim();
    if (!line.startsWith('data:')) return false;
    const data = line.slice(5).trim();
    if (data === '[DONE]') return true;
    let ev;
    try { ev = JSON.parse(data); } catch { return false; }
    onEvent(ev);
    return false;
  };
  for (;;) {
    const { value, done } = await reader.read();
    buf += done ? dec.decode() : dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      if (handle(line)) return;
    }
    if (done) { handle(buf); return; } // the last event may have no trailing newline
  }
}

const CUT_OFF = 'The AI reached its length limit, so this answer may be incomplete. Ask it to continue, or to make a smaller change.';

async function anthropic(ai, messages, system, onToken, signal, onNotice) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal,
    headers: {
      'content-type': 'application/json',
      'x-api-key': ai.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({ model: ai.model || 'claude-sonnet-5-6', max_tokens: 16000, system, messages, stream: true }),
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 400)}`);
  let text = '';
  await readSSE(res, (ev) => {
    if (ev.type === 'content_block_delta' && ev.delta && ev.delta.text) { text += ev.delta.text; onToken(text); }
    if (ev.type === 'message_delta' && ev.delta && ev.delta.stop_reason === 'max_tokens') onNotice(CUT_OFF);
    if (ev.type === 'error') throw new Error('Anthropic API: ' + ((ev.error && ev.error.message) || 'unknown error'));
  });
  return text;
}

function loadScriptOnce(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[data-src="${src}"]`)) { res(); return; }
    const def = window.define; window.define = undefined; // hide Monaco's AMD loader
    const sc = document.createElement('script');
    sc.src = src; sc.dataset.src = src;
    sc.onload = () => { window.define = def; res(); };
    sc.onerror = () => { window.define = def; rej(new Error('Could not load ' + src + ' (check your internet connection)')); };
    document.head.appendChild(sc);
  });
}

/** Puter.js: free Claude/GPT/Gemini in the browser, no API key (user signs in to Puter once). */
async function puterChat(ai, messages, system, onToken, signal) {
  if (!window.puter) await loadScriptOnce('https://js.puter.com/v2/');
  const msgs = [{ role: 'system', content: system }, ...messages];
  const run = async (model) => {
    const opts = { stream: true };
    if (model) opts.model = model;
    const resp = await window.puter.ai.chat(msgs, opts);
    let text = '';
    if (resp && typeof resp[Symbol.asyncIterator] === 'function') {
      for await (const part of resp) {
        if (signal && signal.aborted) throw new DOMException('Stopped', 'AbortError');
        if (part && (part.error || part.type === 'error' || part.success === false)) throw part.error || part;
        const t = (part && (part.text ?? (part.message && part.message.content))) || '';
        if (t) { text += t; onToken(text); }
      }
    } else {
      text = typeof resp === 'string' ? resp : (resp && (resp.message?.content?.[0]?.text || resp.message?.content || resp.text)) || String(resp);
      onToken(text);
    }
    return text;
  };
  const msg = (e) => (e && (e.message || (e.error && (e.error.message || e.error)) || (typeof e === 'string' ? e : JSON.stringify(e)))) || 'Puter AI error';
  try { return await run(ai.model); } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    if (ai.model && /model|not found|unsupported|invalid/i.test(msg(e))) return run('');
    throw new Error('Puter: ' + msg(e));
  }
}

async function openaiCompat(ai, messages, system, onToken, signal, onNotice) {
  const preset = AI_PROVIDERS[ai.provider] || AI_PROVIDERS.openai;
  const base = (ai.baseUrl && ai.baseUrl !== 'https://' ? ai.baseUrl : preset.baseUrl).replace(/\/$/, '');
  const headers = { 'content-type': 'application/json' };
  if (ai.apiKey) headers.authorization = 'Bearer ' + ai.apiKey;
  if (ai.provider === 'openrouter') { headers['HTTP-Referer'] = location.origin; headers['X-Title'] = 'Dev Engine'; }
  const url = ai.provider === 'pollinations' ? base : base + '/chat/completions';
  const res = await fetch(url, {
    method: 'POST', signal, headers,
    body: JSON.stringify({ model: ai.model, stream: true, messages: [{ role: 'system', content: system }, ...messages] }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 400)}`);
  let text = '';
  if (!/event-stream/.test(res.headers.get('content-type') || '')) {
    const raw = await res.text();
    try { const j = JSON.parse(raw); text = j.choices?.[0]?.message?.content || raw; } catch { text = raw; }
    onToken(text);
    return text;
  }
  await readSSE(res, (ev) => {
    if (ev.error) throw new Error('API: ' + (ev.error.message || JSON.stringify(ev.error)));
    const d = ev.choices && ev.choices[0] && ev.choices[0].delta;
    if (ev.choices && ev.choices[0] && ev.choices[0].finish_reason === 'length') onNotice(CUT_OFF);
    if (d && d.content) { text += d.content; onToken(text); }
  });
  return text;
}

/** Tiny, safe markdown → HTML for agent messages. */
export function renderMarkdown(md) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const blocks = [];
  let s = md.replace(/```([\w-]*)\n([\s\S]*?)```/g, (m, lang, code) => { blocks.push(`<pre><code>${esc(code)}</code></pre>`); return `\u0000${blocks.length - 1}\u0000`; });
  s = esc(s)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:]|$)/g, '$1<i>$2</i>')
    .replace(/^### (.*)$/gm, '<b>$1</b>')
    .replace(/^## (.*)$/gm, '<b>$1</b>')
    .replace(/^# (.*)$/gm, '<b>$1</b>')
    .replace(/^\s*[-*] (.*)$/gm, '• $1')
    .replace(/\n/g, '<br>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => blocks[+i]);
}
