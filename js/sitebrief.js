// Turns an AI-written "brief" (small JSON) into a builder site. Everything from the AI is checked before use.
import { el, section, SECTION_LIBRARY, KINDS, FONTS, artwork, make3D, is3D, detectKind, extractName } from './sitegen.js';
import { isDark } from './siterender.js';

export const BRIEF_SYSTEM = 'You are a senior web designer and copywriter. Reply with ONE valid JSON object only — no prose, no code fences.';

export function briefPrompt(request) {
  return `Design a one-page website for this request:
"""${request}"""

Follow the request closely: its subject, name, language, mood, colours, art style and any sections it asks for. Make the design and wording specific to this subject, not a generic business page.
Do not invent facts. No made-up reviews, statistics, awards, prices, addresses, phone numbers or dates: use a clear placeholder in [square brackets] where the owner must fill something in.

JSON format:
{"name":"site name","emoji":"one emoji for the subject",
"theme":{"primary":"#rrggbb","accent":"#rrggbb","bg":"#rrggbb","text":"#rrggbb","font":"...","headingFont":"...","radius":0-32},
"hero":{"layout":"split"|"center","effect":"none"|"gradient-shift"|"bubbles","eyebrow":"short line","headline":"...","sub":"1-2 sentences","button":"..."},
"sections":[{"type":"cards"|"steps"|"text"|"gallery"|"faq"|"pricing"|"cta"|"contact","menu":"1-2 word menu label","title":"...","text":"optional intro or paragraph","button":"optional","items":[{"icon":"emoji","title":"...","text":"...","price":"pricing only"}]}]}

Use 4 to 7 sections in the order that suits the subject, with 3 to 6 items where a section has items. Text must be easy to read on the background. Fonts must be from: ${FONTS.join(', ')}.`;
}

const str = (v, max = 400) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '');
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);

/** Read the JSON object out of an AI reply. */
export function parseBrief(reply) {
  const m = String(reply).match(/\{[\s\S]*\}/);
  let b = null;
  try { b = m && JSON.parse(m[0]); } catch { /* reported below */ }
  if (!b || !b.hero || !str(b.hero.headline) || !Array.isArray(b.sections) || !b.sections.length) throw new Error('The AI returned an incomplete design.');
  return b;
}

export function siteFromBrief(b, prompt = '') {
  const kind = detectKind(prompt);
  const base = KINDS[kind];
  const t = b.theme || {};
  const theme = {
    primary: hex(t.primary, base.theme.primary), accent: hex(t.accent, base.theme.accent), bg: hex(t.bg, base.theme.bg), text: '',
    font: FONTS.includes(t.font) ? t.font : base.theme.font, headingFont: FONTS.includes(t.headingFont) ? t.headingFont : base.theme.headingFont,
    radius: Math.min(32, Math.max(0, Number(t.radius ?? 12) || 0)),
  };
  // never allow light-on-light or dark-on-dark text
  const dark = isDark(theme.bg);
  theme.text = hex(t.text, '');
  if (!theme.text || isDark(theme.text) === dark) theme.text = dark ? '#f4f4f5' : '#18181b';
  const name = extractName(prompt) || str(b.name, 40) || base.label;
  const emoji = str(b.emoji, 8) || base.emoji;
  const hero = b.hero;
  const center = hero.layout === 'center';
  const cta = str(hero.button, 30) || 'Learn more';
  const links = [];

  const sections = b.sections.slice(0, 9).map((s, i) => {
    const items = (Array.isArray(s.items) ? s.items : []).slice(0, 8).filter((x) => x && typeof x === 'object');
    const title = str(s.title, 90) || str(s.menu, 30) || 'More';
    const text = str(s.text, 900);
    const bg = i % 2 ? { bgAlt: true } : {};
    const head = [el('heading', { text: title, level: 2 }, { align: 'center', span: true }, { in: 'fade-up' }),
      ...(text ? [el('text', { text }, { align: 'center', span: true, opacity: 0.8 }, { in: 'fade-up', delay: 0.1 })] : [])];
    const anim = (n) => ({ in: 'fade-up', delay: 0.1 * n, hover: 'lift' });
    const grid = items.length === 2 || items.length === 4 ? 'grid2' : 'grid3';
    let sec;
    if (s.type === 'contact') {
      sec = section('contact', title, { layout: 'split', style: { padY: 90, ...bg }, elements: [
        el('heading', { text: title, level: 2 }, { col: 0 }, { in: 'fade-up' }),
        el('text', { text: [text, ...items.map((x) => `${str(x.icon, 8)} ${str(x.title, 80)}${x.text ? ': ' + str(x.text, 160) : ''}`.trim())].filter(Boolean).join('\n') || '✉️ [your email]\n📞 [your phone]' }, { col: 0, fontSize: 17, lineHeight: 1.9 }, { in: 'fade-up', delay: 0.1 }),
        el('form', { fields: ['Your name', 'Email or phone', 'Message'], button: str(s.button, 30) || 'Send message', email: '' }, { col: 1 }, { in: 'from-right', delay: 0.1 })] });
    } else if (s.type === 'cta') {
      const color = isDark(theme.primary) ? '#ffffff' : '#18181b';
      sec = section('cta', title, { layout: 'stack', style: { padY: 80, bg: theme.primary, color, align: 'center' }, elements: [
        ...head.map((e) => ({ ...e, style: { ...e.style, color } })), el('button', { text: str(s.button, 30) || cta, href: '#contact', variant: 'light' }, {}, { in: 'zoom-in', delay: 0.2, hover: 'grow' })] });
    } else if (s.type === 'gallery' && items.length) {
      sec = section('gallery', title, { layout: 'grid3', style: { padY: 90, ...bg }, elements: [...head,
        ...items.map((x, n) => el('image', { src: artwork(str(x.icon, 8) || emoji, theme, `${title}${n}`, str(x.title, 40)), alt: str(x.title, 80) || title }, { radius: theme.radius }, { in: 'zoom-in', delay: 0.08 * n, hover: 'grow' }))] });
    } else if (s.type === 'pricing' && items.length) {
      sec = section('pricing', title, { layout: 'grid3', style: { padY: 90, ...bg }, elements: [...head,
        ...items.map((x, n) => el('price', { name: str(x.title, 40), price: str(x.price, 20) || '[price]', per: '', features: str(x.text, 300).split(/\s*[,;\n]\s*/).filter(Boolean).slice(0, 6), cta: str(s.button, 30) || 'Choose' }, {}, anim(n)))] });
    } else if (items.length) {
      sec = section('features', title, { layout: s.type === 'faq' ? 'grid2' : grid, style: { padY: 90, ...bg }, elements: [...head,
        ...items.map((x, n) => el('card', { icon: s.type === 'steps' ? String(n + 1) : str(x.icon, 8) || (s.type === 'faq' ? '❓' : emoji), title: str(x.title, 90), text: str(x.text, 400) }, {}, anim(n)))] });
    } else {
      sec = section('about', title, { layout: 'split', style: { padY: 90, ...bg }, elements: [
        el('image', { src: artwork(emoji, theme, title), alt: title }, { radius: theme.radius, col: i % 2, shadow: true }, { in: i % 2 ? 'from-right' : 'from-left' }),
        el('heading', { text: title, level: 2 }, { col: 1 - (i % 2) }, { in: 'fade-up' }),
        el('text', { text }, { col: 1 - (i % 2), fontSize: 18, opacity: 0.85 }, { in: 'fade-up', delay: 0.1 })] });
    }
    sec.menu = str(s.menu, 20);
    return sec;
  });
  if (!sections.some((s) => s.type === 'contact')) sections.push({ ...SECTION_LIBRARY.contact.make(name, base), menu: 'Contact' });

  const anchors = { features: 'services', about: 'about', gallery: 'gallery', pricing: 'pricing', cta: 'cta', contact: 'contact' };
  const used = new Set();
  for (const s of sections) {
    const a = used.has(anchors[s.type]) ? s.id : anchors[s.type];
    used.add(a);
    if (s.menu && links.length < 6) links.push({ text: s.menu, href: '#' + a });
    delete s.menu;
  }
  const c = center ? { align: 'center' } : {};
  const col = center ? {} : { col: 0 };
  const site = {
    version: 1, name, kind, emoji, theme, seo: { title: name, description: str(hero.sub, 160) },
    sections: [
      section('navbar', 'Navbar', { style: { bg: theme.bg, padY: 14, sticky: true, shadow: true }, elements: [el('nav', { brand: `${emoji} ${name}`, links, cta, ctaHref: '#contact' })] }),
      section('hero', 'Hero', {
        layout: center ? 'stack' : 'split', style: { padY: 110, bgGradient: true, minH: 520, align: center ? 'center' : 'left' },
        anim: { bgEffect: ['gradient-shift', 'bubbles'].includes(hero.effect) ? hero.effect : 'none' },
        elements: [
          ...(center ? [el('icon', { text: emoji }, { fontSize: 96, ...c }, { in: 'zoom-in', loop: 'float' })] : []),
          ...(str(hero.eyebrow) ? [el('text', { text: str(hero.eyebrow, 60) }, { ...c, ...col, color: theme.primary, weight: 700, fontSize: 15, letterSpacing: 1 }, { in: 'fade-down' })] : []),
          el('heading', { text: str(hero.headline, 110), level: 1 }, { ...c, ...col, fontSize: 54 }, { in: 'fade-up', delay: 0.1 }),
          el('text', { text: str(hero.sub, 300) }, { ...c, ...col, fontSize: 19, opacity: 0.85 }, { in: 'fade-up', delay: 0.25 }),
          el('button', { text: cta, href: links[0] ? links[0].href : '#contact', variant: 'solid' }, { ...col }, { in: 'zoom-in', delay: 0.4, hover: 'lift' }),
          ...(center ? [] : [el('image', { src: artwork(emoji, theme, name), alt: name }, { col: 1, radius: theme.radius, shadow: true }, { in: 'zoom-in', delay: 0.2 })]),
        ],
      }),
      ...sections,
      section('footer', 'Footer', { style: { padY: 40, bg: '#18181b', color: '#d4d4d8', align: 'center' }, elements: [
        el('text', { text: `${emoji} ${name}` }, { align: 'center', fontSize: 20, weight: 700, color: '#ffffff' }),
        el('text', { text: `© ${new Date().getFullYear()} ${name}` }, { align: 'center', fontSize: 14, opacity: 0.7 })] }),
    ],
  };
  if (is3D(prompt)) make3D(site);
  return site;
}
