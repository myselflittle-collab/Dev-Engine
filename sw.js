// Dev Engine service worker: opens the IDE without a connection.
// - App files: network first (you always get the newest version online), cache when offline.
// - Version-pinned libraries (Monaco, xterm, Pyodide…): cached the first time they are used.
// - Everything else (AI, GitHub, weather APIs…): never touched or stored.
export const SHELL_CACHE = 'devengine-shell-v1';
export const LIB_CACHE = 'devengine-libs-v1';

const app = (id, tests) => ['index.html', 'style.css', 'app.js', ...(tests ? ['logic.js', 'logic.test.js'] : [])].map((f) => `apps/${id}/${f}`);
export const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/builder.css',
  'assets/logo.svg', 'assets/icon-180.png', 'assets/icon-192.png', 'assets/icon-512.png',
  ...['agentplan', 'ai', 'app', 'appgen', 'assistant', 'backend', 'builder', 'github', 'media', 'python', 'runner', 'sandbox', 'shell', 'sitegen', 'sitebrief', 'siterender', 'store', 'templates', 'ui', 'vfs'].map((f) => `js/${f}.js`),
  'apps/_base.css',
  ...['todo', 'calculator', 'expense', 'tictactoe'].flatMap((id) => app(id, true)),
  ...['notes', 'quiz', 'timer', 'weather', 'snake', 'password', 'converter', 'drawing', 'kanban'].flatMap((id) => app(id, false)),
];

/** Only exact versions are safe to keep: their content never changes. */
export function isPinnedLibrary(href) {
  const u = new URL(href);
  return u.origin === 'https://cdn.jsdelivr.net' && /^\/(npm\/(@[\w.-]+\/)?[\w.-]+@\d+\.\d+\.\d+|pyodide\/v\d+\.\d+\.\d+)\//.test(u.pathname);
}

async function networkFirst(req) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    // revalidate, so files of an old and a new version are never mixed
    const res = await fetch(req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' }));
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch (e) {
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('index.html'));
    if (hit) return hit;
    throw e;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(LIB_CACHE);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  // ask with CORS so the response is readable and does not use up extra storage quota
  const res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
  if (res.ok) await cache.put(req.url, res.clone()).catch(() => { /* storage full: still works online */ });
  return res;
}

if (typeof ServiceWorkerGlobalScope !== 'undefined' && self instanceof ServiceWorkerGlobalScope) {
  self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
  });
  self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('devengine-') && k !== SHELL_CACHE && k !== LIB_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
  });
  self.addEventListener('fetch', (e) => {
    const { request } = e;
    if (request.method !== 'GET' || request.headers.has('range')) return;
    const url = new URL(request.url);
    if (url.href.startsWith(self.registration.scope) && !url.pathname.endsWith('/health')) e.respondWith(networkFirst(request));
    else if (isPinnedLibrary(url.href)) e.respondWith(cacheFirst(request));
  });
}
