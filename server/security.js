// Request checks for the Dev Engine backend. Kept separate from server.js so they can be unit-tested.
import path from 'node:path';
import crypto from 'node:crypto';

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export const isLoopbackHost = (h) => LOOPBACK.has(String(h || '').toLowerCase());

/** Compare tokens without leaking their contents through timing. */
export function tokenMatches(expected, given) {
  const hash = (s) => crypto.createHash('sha256').update(String(s ?? '')).digest();
  return crypto.timingSafeEqual(hash(expected), hash(given));
}

/**
 * May this WebSocket client run code here?
 * With a token: the token decides. Without one: only pages served from this computer, because browsers
 * let ANY website open ws://localhost — without this check a malicious page could run commands.
 * Non-browser clients send no Origin header and are allowed (the server listens on loopback only).
 */
export function isAuthorized({ token, given, origin }) {
  if (token) return tokenMatches(token, given);
  if (origin === undefined) return true;
  try { return isLoopbackHost(new URL(origin).hostname); } catch { return false; }
}

/** Map a URL path to a file inside root, or null if it is malformed, outside root, hidden or backend code. */
export function resolveStatic(root, pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  if (p.includes('\0')) return null;
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  const rel = path.relative(root, file);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const parts = rel.split(path.sep);
  if (parts.some((s) => s.startsWith('.')) || parts[0] === 'server' || parts.includes('node_modules')) return null;
  return file;
}
