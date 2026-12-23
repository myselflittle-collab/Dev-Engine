// Website templates for the visual builder (pure data, no DOM).
let n = 0;
export const uid = (p = 'x') => p + (Date.now().toString(36).slice(-4)) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);

export function el(kind, props = {}, style = {}, anim = {}) {
  return { id: uid('e'), kind, props, style, anim };
}
export function section(type, name, opts = {}) {
  return { id: uid('s'), type, name, layout: opts.layout || 'stack', style: opts.style || {}, anim: opts.anim || {}, elements: opts.elements || [] };
}

export const FONTS = ['Poppins', 'Inter', 'Montserrat', 'Playfair Display', 'Lora', 'Nunito', 'Raleway', 'Space Grotesk', 'DM Sans', 'Merriweather', 'Pacifico', 'Bebas Neue', 'Roboto', 'Noto Sans Oriya'];

const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };

/** An illustration about the subject (an inline SVG), used until the owner adds real photos. */
export function artwork(emoji, theme, seed = '', label = '') {
  const x = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const h = hash(seed + emoji); const n = (i, m) => (h >>> i) % m;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" gradientTransform="rotate(${n(0, 90)})"><stop stop-color="${theme.primary}"/><stop offset="1" stop-color="${theme.accent}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><g fill="#fff" opacity=".16"><circle cx="${n(3, 800)}" cy="${n(5, 600)}" r="${120 + n(7, 120)}"/><circle cx="${n(9, 800)}" cy="${n(11, 600)}" r="${60 + n(13, 120)}"/></g><circle cx="400" cy="${label ? 260 : 300}" r="170" fill="#fff" opacity=".88"/><text x="400" y="${label ? 325 : 365}" font-size="180" text-anchor="middle">${x(emoji)}</text>${label ? `<text x="400" y="530" font-size="46" font-family="sans-serif" font-weight="700" fill="#fff" stroke="#0008" stroke-width="6" paint-order="stroke" text-anchor="middle">${x(label.slice(0, 30))}</text>` : ''}</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/');
}

export const KINDS = {
  business: {
    label: 'Business', emoji: '💼', words: ['business', 'company', 'firm', 'consult', 'service', 'agency', 'office'],
    theme: { primary: '#2563eb', accent: '#f59e0b', bg: '#ffffff', text: '#0f172a', font: 'Inter', headingFont: 'Poppins', radius: 12 },
    headline: 'Grow your business with confidence', sub: 'Professional services that help you save time, win customers and grow faster.',
    services: [['🚀', 'Strategy', 'Clear plans that turn your goals into results.'], ['📈', 'Growth', 'Marketing and sales that bring real customers.'], ['🤝', 'Support', 'A friendly team that is always one call away.']],
    about: 'We are a passionate team helping small and growing businesses succeed since 2015.', cta: 'Get a free consultation',
  },
  restaurant: {
    label: 'Restaurant / Café', emoji: '🍽️', words: ['restaurant', 'cafe', 'café', 'coffee', 'bakery', 'food', 'pizza', 'kitchen', 'dhaba', 'hotel food', 'bistro', 'cake', 'sweet', 'tea'],
    theme: { primary: '#c2410c', accent: '#facc15', bg: '#fffaf3', text: '#2b1a0e', font: 'Nunito', headingFont: 'Playfair Display', radius: 16 },
    headline: 'Fresh food, made with love', sub: 'Handcrafted dishes, warm drinks and a cozy place to enjoy them.',
    services: [['🥐', 'Fresh Daily', 'Baked and cooked every morning with local ingredients.'], ['☕', 'Great Coffee', 'Single-origin beans roasted to perfection.'], ['🛵', 'Fast Delivery', 'Hot food at your door in 30 minutes.']],
    about: 'A family kitchen serving our neighbourhood with recipes passed down for generations.', cta: 'Book a table',
  },
  pet: {
    label: 'Pet / Vet clinic', emoji: '🐾', words: ['pet', 'vet', 'vet clinic', 'pet clinic', 'animal clinic', 'pet care', 'veterinary', 'dog', 'cat', 'animal', 'puppy', 'groom'],
    theme: { primary: '#0d9488', accent: '#f97316', bg: '#f0fdfa', text: '#0f2e2b', font: 'Nunito', headingFont: 'Poppins', radius: 20 },
    headline: 'Happy pets, healthy lives', sub: 'Caring vets, grooming and 24/7 emergency help for your furry family.',
    services: [['🩺', 'Check-ups', 'Complete health exams and vaccinations.'], ['✂️', 'Grooming', 'Baths, haircuts and nail care with gentle hands.'], ['🚑', '24/7 Emergency', 'Urgent care whenever your pet needs us.']],
    about: 'Our certified veterinarians treat every pet like our own — with patience, kindness and modern care.', cta: 'Book an appointment',
  },
  portfolio: {
    label: 'Portfolio', emoji: '🎨', words: ['portfolio', 'designer', 'photographer', 'photography', 'artist', 'personal', 'resume', 'cv', 'freelance', 'developer', 'my work'],
    theme: { primary: '#7c3aed', accent: '#22d3ee', bg: '#0b0b12', text: '#f4f4f5', font: 'Inter', headingFont: 'Space Grotesk', radius: 14 },
    headline: "Hi, I'm a designer & developer", sub: 'I craft beautiful, fast and user-friendly digital experiences.',
    services: [['🎯', 'UI/UX Design', 'Interfaces people love to use.'], ['💻', 'Web Development', 'Modern, responsive websites and apps.'], ['✨', 'Branding', 'Logos and identities that stand out.']],
    about: 'I turn ideas into products. I have worked with startups and brands to design and build websites, apps and identities.', cta: 'Hire me',
  },
  fitness: {
    label: 'Gym / Fitness', emoji: '💪', words: ['gym', 'fitness', 'yoga', 'trainer', 'workout', 'crossfit', 'sport'],
    theme: { primary: '#ef4444', accent: '#facc15', bg: '#0a0a0a', text: '#fafafa', font: 'Montserrat', headingFont: 'Bebas Neue', radius: 8 },
    headline: 'Stronger every day', sub: 'Expert trainers, modern equipment and classes for every level.',
    services: [['🏋️', 'Strength', 'Build muscle with guided programs.'], ['🧘', 'Yoga', 'Flexibility, balance and calm.'], ['🥗', 'Nutrition', 'Meal plans that fuel your goals.']],
    about: 'Join a community that pushes you to be your best — no judgement, only progress.', cta: 'Start free trial',
  },
  salon: {
    label: 'Salon / Spa', emoji: '💇', words: ['salon', 'spa', 'beauty', 'barber', 'makeup', 'nail', 'parlour', 'parlor'],
    theme: { primary: '#db2777', accent: '#fbbf24', bg: '#fff7fb', text: '#3b0a24', font: 'Lora', headingFont: 'Playfair Display', radius: 24 },
    headline: 'Look good, feel amazing', sub: 'Hair, skin and spa treatments by award-winning stylists.',
    services: [['💇‍♀️', 'Hair Styling', 'Cuts, colour and treatments.'], ['💅', 'Nails', 'Manicure, pedicure and nail art.'], ['🧖', 'Spa', 'Relaxing massages and facials.']],
    about: 'A calm, luxurious space where you can relax while our experts take care of you.', cta: 'Book now',
  },
  shop: {
    label: 'Online store', emoji: '🛍️', words: ['shop', 'store', 'ecommerce', 'e-commerce', 'boutique', 'clothing', 'fashion', 'products', 'sell', 'watch', 'watches', 'jewel', 'jewellery', 'jewelry', 'shoe', 'sneaker', 'mobile', 'phone', 'electronics', 'gadget', 'furniture', 'perfume', 'bag', 'saree', 'almirah', 'wardrobe', 'mall', 'toy', 'eyewear', 'glasses', 'laptop', 'headphone'],
    theme: { primary: '#111827', accent: '#10b981', bg: '#ffffff', text: '#111827', font: 'DM Sans', headingFont: 'Poppins', radius: 12 },
    headline: 'New collection is here', sub: 'Quality products, honest prices and free shipping on every order.',
    services: [['🚚', 'Free Shipping', 'On all orders, every day.'], ['↩️', 'Easy Returns', '30-day no-questions return policy.'], ['🔒', 'Secure Payment', 'UPI, cards and cash on delivery.']],
    about: 'We handpick every product so you get the best quality at the best price.', cta: 'Shop now',
  },
  education: {
    label: 'Education / Course', emoji: '🎓', words: ['school', 'course', 'tutor', 'coaching', 'academy', 'education', 'class', 'learn', 'college', 'institute'],
    theme: { primary: '#4f46e5', accent: '#f59e0b', bg: '#f8fafc', text: '#1e1b4b', font: 'Nunito', headingFont: 'Poppins', radius: 16 },
    headline: 'Learn skills that change your life', sub: 'Live classes, expert teachers and certificates that matter.',
    services: [['📚', 'Expert Courses', 'Structured lessons from industry experts.'], ['👩‍🏫', 'Live Classes', 'Ask questions and learn together.'], ['🏆', 'Certificates', 'Show the world what you can do.']],
    about: 'Thousands of students have upgraded their careers with our practical, affordable courses.', cta: 'Enroll today',
  },
  event: {
    label: 'Wedding / Event', emoji: '💍', words: ['wedding', 'event', 'party', 'conference', 'birthday', 'marriage', 'festival', 'meetup'],
    theme: { primary: '#b45309', accent: '#e11d48', bg: '#fffbf5', text: '#3f2a14', font: 'Lora', headingFont: 'Pacifico', radius: 18 },
    headline: 'Celebrate the moments that matter', sub: 'Join us for a day full of love, music and memories.',
    services: [['📅', 'Date', 'Saturday, 12 December 2026'], ['📍', 'Venue', 'Royal Garden, Bhubaneswar'], ['🎶', 'Celebration', 'Dinner, music and dancing']],
    about: 'We would be honoured to celebrate this special day with you and your family.', cta: 'RSVP now',
  },
  travel: {
    label: 'Travel / Hotel', emoji: '✈️', words: ['travel', 'tour', 'hotel', 'resort', 'trip', 'holiday', 'homestay', 'tourism'],
    theme: { primary: '#0284c7', accent: '#f97316', bg: '#f0f9ff', text: '#0c2a3e', font: 'Inter', headingFont: 'Montserrat', radius: 18 },
    headline: 'Your next adventure starts here', sub: 'Handpicked trips, cozy stays and memories for a lifetime.',
    services: [['🏝️', 'Beach Escapes', 'Sun, sand and sea.'], ['🏔️', 'Mountain Trips', 'Fresh air and stunning views.'], ['🏨', 'Best Stays', 'Comfortable rooms at great prices.']],
    about: 'We plan every detail so you can simply enjoy the journey.', cta: 'Plan my trip',
  },
  medical: {
    label: 'Clinic / Doctor', emoji: '🩺', words: ['doctor', 'clinic', 'hospital', 'dental', 'dentist', 'health', 'medical', 'physio', 'pharmacy'],
    theme: { primary: '#0891b2', accent: '#22c55e', bg: '#ffffff', text: '#0f2933', font: 'Inter', headingFont: 'Poppins', radius: 14 },
    headline: 'Caring for you and your family', sub: 'Experienced doctors, modern equipment and same-day appointments.',
    services: [['👨‍⚕️', 'General Care', 'Check-ups and everyday health.'], ['🦷', 'Specialists', 'Expert care when you need it.'], ['🧪', 'Lab Tests', 'Accurate results, fast.']],
    about: 'Our clinic has served the community for over 20 years with compassion and trust.', cta: 'Book appointment',
  },
  tech: {
    label: 'Startup / App', emoji: '🚀', words: ['startup', 'saas', 'app', 'software', 'tech', 'ai', 'product', 'platform', 'digital'],
    theme: { primary: '#6366f1', accent: '#22d3ee', bg: '#0b1020', text: '#e5e7eb', font: 'Inter', headingFont: 'Space Grotesk', radius: 14 },
    headline: 'The smarter way to get work done', sub: 'An all-in-one platform that automates the boring stuff so your team can focus on what matters.',
    services: [['⚡', 'Lightning fast', 'Built for speed from day one.'], ['🤖', 'AI powered', 'Smart automation that learns your workflow.'], ['🔐', 'Secure', 'Enterprise-grade privacy and security.']],
    about: 'Trusted by 10,000+ teams around the world.', cta: 'Get started free',
  },
};

/** Product-specific copy so "a website for my watch shop" talks about watches. */
export const PRODUCTS = [
  [/\bwatch(es)?\b|\bclock/i, '⌚', 'Timeless watches, crafted to last', 'Luxury and everyday watches with free shipping and a 2-year warranty.'],
  [/\bshoe|sneaker|footwear/i, '👟', 'Step up your style', 'Comfortable, stylish shoes for every day and every occasion.'],
  [/\b(phone|mobile|smartphone)/i, '📱', 'The latest phones, best prices', 'Genuine smartphones and accessories with easy EMI and fast delivery.'],
  [/\b(laptop|computer|electronic|gadget)/i, '💻', 'Tech that powers your life', 'Laptops, gadgets and accessories from top brands — with expert support.'],
  [/\bheadphone|earbud|speaker/i, '🎧', 'Sound you can feel', 'Premium headphones and speakers for music lovers.'],
  [/\bjewel/i, '💍', 'Jewellery that tells your story', 'Handcrafted gold, silver and diamond designs for every celebration.'],
  [/\bperfume|fragrance|attar/i, '🧴', 'Find your signature scent', 'Long-lasting perfumes and attars from around the world.'],
  [/\bfurniture|sofa|almirah|wardrobe|interior/i, '🛋️', 'Furniture made for living', 'Beautiful, durable furniture and wardrobes delivered to your home.'],
  [/\bbag|handbag|luggage/i, '👜', 'Carry it in style', 'Handbags, backpacks and travel bags built to last.'],
  [/\bsaree|saree|ethnic|kurta/i, '🥻', 'Elegance woven in every thread', 'Handloom sarees and ethnic wear from master weavers.'],
  [/\b(glasses|eyewear|sunglass)/i, '🕶️', 'See the world in style', 'Designer frames and sunglasses with free eye tests.'],
  [/\btoy/i, '🧸', 'Toys that spark joy', 'Safe, fun and educational toys for every age.'],
  [/\bbook/i, '📚', 'Stories worth reading', 'Bestsellers, classics and textbooks delivered to your door.'],
  [/\bflower|florist|bouquet/i, '💐', 'Fresh flowers for every moment', 'Same-day flower delivery for birthdays, weddings and love.'],
  [/\b(car|bike|automobile|scooter)/i, '🚗', 'Drive your dream', 'New and certified pre-owned vehicles with easy finance.'],
];
export const is3D = (t) => /\b3\s?-?d\b|three[ -]?d(imensional)?\b/i.test(String(t));

/** Detect the kind of website and the brand name from a prompt. */
export function detectKind(text) {
  const t = ` ${String(text).toLowerCase()} `;
  let best = 'business'; let score = 0;
  for (const [k, v] of Object.entries(KINDS)) {
    for (const w of v.words) {
      const re = new RegExp(`[^a-z]${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es|ing|er|ers|ant|ants|ation|y|therapy)?[^a-z]`, 'i');
      if (re.test(t) && w.length > score) { best = k; score = w.length; }
    }
  }
  return best;
}

export function extractName(text) {
  const s = String(text);
  let m = s.match(/\b(?:called|named|name is|name it|titled)\s+["“']?([^"”'.,!\n]{2,40})/i);
  if (m) return tidy(m[1]);
  m = s.match(/["“']([^"”']{2,40})["”']/);
  if (m) return tidy(m[1]);
  return '';
}
const tidy = (x) => x.trim().replace(/\s+(website|site|app|with|and|for)\b.*$/i, '').replace(/\b\w/g, (c) => c.toUpperCase());

function navSection(name, k) {
  return section('navbar', 'Navbar', {
    layout: 'stack', style: { bg: k.theme.bg, padY: 14, sticky: true, shadow: true },
    elements: [el('nav', { brand: `${k.emoji} ${name}`, links: [{ text: 'Home', href: '#hero' }, { text: 'Services', href: '#services' }, { text: 'About', href: '#about' }, { text: 'Gallery', href: '#gallery' }, { text: 'Contact', href: '#contact' }], cta: k.cta, ctaHref: '#contact' })],
  });
}

export const SECTION_LIBRARY = {
  navbar: { label: 'Navbar', icon: '🧭', make: (name, k) => navSection(name, k) },
  hero: {
    label: 'Hero', icon: '🦸', make: (name, k) => section('hero', 'Hero', {
      layout: 'split', style: { padY: 110, bgGradient: true, minH: 560, align: 'left' }, anim: { bgEffect: 'gradient-shift' },
      elements: [
        el('text', { text: `Welcome to ${name}` }, { color: k.theme.primary, weight: 700, fontSize: 15, letterSpacing: 2, upper: true }, { in: 'fade-down', dur: 0.7 }),
        el('heading', { text: k.headline, level: 1 }, { fontSize: 56 }, { in: 'fade-up', dur: 0.9, delay: 0.1 }),
        el('text', { text: k.sub }, { fontSize: 19, opacity: 0.85 }, { in: 'fade-up', dur: 0.9, delay: 0.25 }),
        el('button', { text: k.cta, href: '#contact', variant: 'solid' }, {}, { in: 'zoom-in', delay: 0.4, hover: 'lift' }),
        el('button', { text: 'Learn more', href: '#about', variant: 'outline' }, {}, { in: 'zoom-in', delay: 0.5, hover: 'lift' }),
        el('icon', { text: k.emoji }, { fontSize: 180, col: 1 }, { in: 'zoom-in', dur: 1, delay: 0.2, loop: 'float' }),
      ],
    }),
  },
  features: {
    label: 'Services / Features', icon: '⭐', make: (name, k) => section('features', 'Services', {
      layout: 'grid3', style: { padY: 90 },
      elements: [
        el('heading', { text: 'What we offer', level: 2 }, { align: 'center', span: true }, { in: 'fade-up' }),
        el('text', { text: `Everything you need from ${name}, in one place.` }, { align: 'center', span: true, opacity: 0.75 }, { in: 'fade-up', delay: 0.1 }),
        ...k.services.map(([icon, title, text], i) => el('card', { icon, title, text }, {}, { in: 'fade-up', delay: 0.15 * i, hover: 'lift' })),
      ],
    }),
  },
  about: {
    label: 'About', icon: '📖', make: (name, k) => section('about', 'About', {
      layout: 'split', style: { padY: 90, bgAlt: true },
      elements: [
        el('image', { src: artwork(k.emoji, k.theme, name + 'about'), alt: `About ${name}` }, { radius: 24, col: 0, shadow: true }, { in: 'from-left', dur: 1 }),
        el('heading', { text: `About ${name}`, level: 2 }, { col: 1 }, { in: 'from-right' }),
        el('text', { text: k.about }, { col: 1, fontSize: 18, opacity: 0.85 }, { in: 'from-right', delay: 0.15 }),
        el('stats', { items: [['10+', 'Years'], ['5k+', 'Happy customers'], ['4.9★', 'Rating']] }, { col: 1 }, { in: 'fade-up', delay: 0.3 }),
      ],
    }),
  },
  gallery: {
    label: 'Gallery', icon: '🖼️', make: (name, k) => section('gallery', 'Gallery', {
      layout: 'grid3', style: { padY: 90 },
      elements: [
        el('heading', { text: 'Gallery', level: 2 }, { align: 'center', span: true }, { in: 'fade-up' }),
        ...[...k.services, ...k.services].map(([icon, title], i) => el('image', { src: artwork(i < 3 ? icon : k.emoji, k.theme, name + i, i < 3 ? title : ''), alt: i < 3 ? title : `${name} photo ${i + 1}` }, { radius: 16 }, { in: 'zoom-in', delay: 0.08 * i, hover: 'grow' })),
      ],
    }),
  },
  video: {
    label: 'Video', icon: '🎬', make: () => section('video', 'Video', {
      layout: 'stack', style: { padY: 90, bgAlt: true, align: 'center' },
      elements: [
        el('heading', { text: 'See us in action', level: 2 }, { align: 'center' }, { in: 'fade-up' }),
        el('video', { src: '', poster: '' }, { radius: 20, width: 80, shadow: true }, { in: 'zoom-in', delay: 0.1 }),
      ],
    }),
  },
  testimonials: {
    label: 'Testimonials', icon: '💬', make: () => section('testimonials', 'Testimonials', {
      layout: 'grid3', style: { padY: 90 },
      elements: [
        el('heading', { text: 'What people say', level: 2 }, { align: 'center', span: true }, { in: 'fade-up' }),
        el('quote', { text: 'Absolutely amazing service. Highly recommended to everyone!', author: 'Priya S.', rating: 5 }, {}, { in: 'fade-up', hover: 'lift' }),
        el('quote', { text: 'Friendly people and great quality. I keep coming back.', author: 'Rahul M.', rating: 5 }, {}, { in: 'fade-up', delay: 0.15, hover: 'lift' }),
        el('quote', { text: 'Fast, professional and affordable. Five stars!', author: 'Ananya P.', rating: 5 }, {}, { in: 'fade-up', delay: 0.3, hover: 'lift' }),
      ],
    }),
  },
  pricing: {
    label: 'Pricing', icon: '💳', make: () => section('pricing', 'Pricing', {
      layout: 'grid3', style: { padY: 90, bgAlt: true },
      elements: [
        el('heading', { text: 'Simple pricing', level: 2 }, { align: 'center', span: true }, { in: 'fade-up' }),
        el('price', { name: 'Basic', price: '₹499', per: '/month', features: ['Essential features', 'Email support'], cta: 'Choose' }, {}, { in: 'fade-up', hover: 'lift' }),
        el('price', { name: 'Pro', price: '₹999', per: '/month', features: ['Everything in Basic', 'Priority support', 'Extra features'], cta: 'Choose', featured: true }, {}, { in: 'fade-up', delay: 0.15, hover: 'lift' }),
        el('price', { name: 'Premium', price: '₹1999', per: '/month', features: ['Everything in Pro', 'Dedicated manager'], cta: 'Choose' }, {}, { in: 'fade-up', delay: 0.3, hover: 'lift' }),
      ],
    }),
  },
  cta: {
    label: 'Call to action', icon: '📣', make: (name, k) => section('cta', 'Call to action', {
      layout: 'stack', style: { padY: 80, bg: k.theme.primary, color: '#ffffff', align: 'center' }, anim: { bgEffect: 'gradient-shift' },
      elements: [
        el('heading', { text: 'Ready to get started?', level: 2 }, { align: 'center', color: '#ffffff' }, { in: 'zoom-in' }),
        el('text', { text: `Join hundreds of happy customers of ${name} today.` }, { align: 'center', color: '#ffffff', opacity: 0.9 }, { in: 'fade-up', delay: 0.1 }),
        el('button', { text: k.cta, href: '#contact', variant: 'light' }, {}, { in: 'zoom-in', delay: 0.2, loop: 'pulse', hover: 'grow' }),
      ],
    }),
  },
  contact: {
    label: 'Contact', icon: '✉️', make: () => section('contact', 'Contact', {
      layout: 'split', style: { padY: 90 },
      elements: [
        el('heading', { text: 'Get in touch', level: 2 }, { col: 0 }, { in: 'fade-up' }),
        el('text', { text: '📍 Main Road, Bhubaneswar, Odisha\n📞 +91 98765 43210\n✉️ hello@example.com\n🕘 Mon–Sat, 9am – 8pm' }, { col: 0, fontSize: 17, lineHeight: 2 }, { in: 'fade-up', delay: 0.1 }),
        el('form', { fields: ['Your name', 'Email or phone', 'Message'], button: 'Send message', email: '' }, { col: 1 }, { in: 'from-right', delay: 0.1 }),
      ],
    }),
  },
  footer: {
    label: 'Footer', icon: '🦶', make: (name, k) => section('footer', 'Footer', {
      layout: 'stack', style: { padY: 40, bg: '#0f172a', color: '#cbd5e1', align: 'center' },
      elements: [
        el('text', { text: `${k.emoji} ${name}` }, { align: 'center', fontSize: 20, weight: 700, color: '#ffffff' }),
        el('social', { links: [{ icon: '📘', href: '#' }, { icon: '📸', href: '#' }, { icon: '▶️', href: '#' }, { icon: '💬', href: '#' }] }, { align: 'center' }, { hover: 'grow' }),
        el('text', { text: `© ${new Date().getFullYear()} ${name}. All rights reserved.` }, { align: 'center', fontSize: 14, opacity: 0.7 }),
      ],
    }),
  },
  showcase3d: {
    label: '3D showcase', icon: '🧊', make: (name, k) => section('showcase3d', '3D showcase', {
      layout: 'split', style: { padY: 100, bgGradient: true }, anim: { bgEffect: '3d-grid' },
      elements: [
        el('heading', { text: 'See it in 3D', level: 2 }, { col: 0 }, { in: 'rise-3d' }),
        el('text', { text: 'Drag to rotate, pinch to zoom — and on iPhone/iPad tap “View in your space” to place it in your room with AR.' }, { col: 0, opacity: 0.85, fontSize: 18 }, { in: 'fade-up', delay: 0.15 }),
        el('model3d', { src: '', emoji: k.emoji, autoRotate: true, ar: true }, { col: 1 }, { in: 'zoom-in', dur: 1.1 }),
      ],
    }),
  },
  free: {
    label: 'Free canvas (drag anywhere)', icon: '🎨', make: (name, k) => section('free', 'Free canvas', {
      layout: 'free', style: { padY: 0, minH: 480, bgAlt: true },
      elements: [
        el('heading', { text: 'Drag me anywhere', level: 2 }, { fontSize: 42 }, { in: 'fade-up' }),
        el('shape', { shape: 'circle' }, { bg: k.theme.accent, width: 18 }, { in: 'zoom-in', loop: 'float' }),
        el('button', { text: 'A free button', href: '#', variant: 'solid' }, {}, { in: 'fade-up', delay: 0.2 }),
      ].map((e, i) => { e.pos = [{ x: 8, y: 18 }, { x: 70, y: 20 }, { x: 10, y: 60 }][i]; return e; }),
    }),
  },
};

export const ELEMENT_LIBRARY = [
  ['heading', '🔠', 'Heading', () => el('heading', { text: 'New heading', level: 2 }, {}, { in: 'fade-up' })],
  ['text', '📝', 'Text', () => el('text', { text: 'Write something amazing here.' }, {}, { in: 'fade-up' })],
  ['button', '🔘', 'Button', () => el('button', { text: 'Click me', href: '#', variant: 'solid' }, {}, { in: 'zoom-in', hover: 'lift' })],
  ['image', '🖼️', 'Image', () => el('image', { src: '', alt: 'Image' }, { radius: 12 }, { in: 'zoom-in' })],
  ['video', '🎬', 'Video', () => el('video', { src: '' }, { radius: 12 }, { in: 'zoom-in' })],
  ['card', '🃏', 'Card', () => el('card', { icon: '✨', title: 'Card title', text: 'Short description.' }, {}, { in: 'fade-up', hover: 'lift' })],
  ['icon', '😀', 'Emoji / icon', () => el('icon', { text: '⭐' }, { fontSize: 64 }, { in: 'zoom-in', loop: 'float' })],
  ['shape', '🟣', 'Shape', () => el('shape', { shape: 'circle' }, { bg: '#f59e0b', width: 20 }, { in: 'zoom-in' })],
  ['quote', '💬', 'Testimonial', () => el('quote', { text: 'Great experience!', author: 'Customer', rating: 5 }, {}, { in: 'fade-up' })],
  ['divider', '➖', 'Divider', () => el('divider', {}, {})],
  ['spacer', '↕️', 'Spacer', () => el('spacer', {}, { height: 40 })],
  ['form', '📮', 'Contact form', () => el('form', { fields: ['Name', 'Email', 'Message'], button: 'Send' }, {}, { in: 'fade-up' })],
  ['social', '🔗', 'Social icons', () => el('social', { links: [{ icon: '📘', href: '#' }, { icon: '📸', href: '#' }, { icon: '▶️', href: '#' }] }, {})],
  ['model3d', '🧊', '3D model', () => el('model3d', { src: '', emoji: '⭐', autoRotate: true, ar: true }, {}, { in: 'zoom-in' })],
  ['map', '🗺️', 'Map', () => el('map', { query: 'Bhubaneswar, Odisha' }, { radius: 16 }, { in: 'fade-up' })],
];

/** What the website is about: "make a website about old temples of Odisha" → "old temples of Odisha". */
export function extractTopic(text) {
  const m = String(text).match(/\b(?:web ?site|web ?page|landing ?page|home ?page|site|page|blog)\s+(?:for|about|on|of)\s+(?:(?:my|our|an?|the)\s+)?([^.,!?\n]+)/i)
    || String(text).match(/\b(?:make|create|build|design|generate)\s+(?:me\s+)?(?:(?:an?|the|my|our)\s+)?([^.,!?\n]+?)\s+(?:web ?site|web ?page|landing ?page|home ?page|site|blog)\b/i);
  if (!m) return '';
  const t = m[1].replace(/\s+(?:called|named|titled|with|using|that|which|in an?|having|and make)\b.*$/i, '').trim();
  return /^(simple|new|nice|good|beautiful|modern|professional|cool|full|3d|website)?$/i.test(t) ? '' : t.slice(0, 60);
}

/** Looks people ask for by name. */
export const STYLES = [
  [/ghibli|paper|parchment|hand[- ]?drawn|storybook|watercolou?r/i, { primary: '#5b7f5a', accent: '#d98e4a', bg: '#f6edd9', text: '#3d3325', font: 'Nunito', headingFont: 'Lora', radius: 18 }],
  [/neon|cyber|futuristic|sci-?fi/i, { primary: '#a855f7', accent: '#22d3ee', bg: '#090314', text: '#f5f3ff', font: 'Inter', headingFont: 'Space Grotesk', radius: 6 }],
  [/luxury|luxurious|elegant|premium|royal/i, { primary: '#b8963e', accent: '#7f1d1d', bg: '#12100c', text: '#f5efe0', font: 'Lora', headingFont: 'Playfair Display', radius: 2 }],
  [/vintage|retro|classic|old[- ]?school/i, { primary: '#a4452c', accent: '#d9a441', bg: '#f7ecd6', text: '#3b2417', font: 'Merriweather', headingFont: 'Playfair Display', radius: 4 }],
  [/playful|kids|children|cartoon|colou?rful/i, { primary: '#e0439b', accent: '#fbbf24', bg: '#fff9e8', text: '#372554', font: 'Nunito', headingFont: 'Pacifico', radius: 28 }],
  [/nature|eco|organic|forest|garden|farm/i, { primary: '#2f7d4f', accent: '#d9a441', bg: '#f5f8ef', text: '#1d3325', font: 'Nunito', headingFont: 'Lora', radius: 18 }],
  [/minimal|clean|simple/i, { primary: '#18181b', accent: '#a1a1aa', bg: '#ffffff', text: '#18181b', font: 'Inter', headingFont: 'Inter', radius: 0 }],
  [/\bdark\b|\bblack\b/i, { bg: '#0c0c10', text: '#f4f4f5' }],
];
const COLOUR_WORDS = { red: '#dc2626', orange: '#ea580c', yellow: '#ca8a04', gold: '#b8963e', green: '#16a34a', teal: '#0d9488', blue: '#2563eb', navy: '#1e3a8a', purple: '#9333ea', pink: '#db2777', brown: '#92400e', maroon: '#7f1d1d' };
const SECTION_ASKS = { pricing: /pric|plans?\b|package/i, video: /video/i, testimonials: /testimonial|review/i, gallery: /galler|photo/i };

/** Create a full website from a prompt like "make a website for my bakery called Sweet Crumbs". */
export function generateSite(prompt = '', forcedKind) {
  const kind = forcedKind || detectKind(prompt);
  let k = KINDS[kind];
  const prod = PRODUCTS.find(([re]) => re.test(prompt));
  if (prod) k = { ...k, emoji: prod[1], headline: prod[2], sub: prod[3] };
  // use what the prompt says about the subject, the look and the sections
  const topic = extractTopic(prompt);
  const generic = kind === 'business' && !prod && !KINDS.business.words.some((w) => prompt.toLowerCase().includes(w));
  if (topic && generic) {
    const T = topic[0].toUpperCase() + topic.slice(1);
    k = { ...k, emoji: '✨', headline: T, sub: `Everything about ${topic}, in one place.`, about: `Tell visitors what makes ${topic} special. Tap this text to write your own.`, cta: 'Get in touch',
      services: [['📖', 'Our story', `How it began and what ${topic} means to us.`], ['⭐', 'Highlights', 'The best things to see and know.'], ['💬', 'Join in', 'Ask a question or take part.']] };
  }
  const theme = { ...k.theme };
  const look = STYLES.find(([re]) => re.test(prompt));
  if (look) Object.assign(theme, look[1]);
  const colour = Object.keys(COLOUR_WORDS).find((c) => new RegExp(`\\b${c}\\b`, 'i').test(prompt));
  if (colour) theme.primary = COLOUR_WORDS[colour];
  k = { ...k, theme };
  const name = extractName(prompt) || (topic && generic ? topic.split(/\s+/).slice(0, 4).join(' ').replace(/\b\w/g, (c) => c.toUpperCase()) : defaultName(kind));
  const order = ['navbar', 'hero', 'features', 'about', 'gallery', 'testimonials', ...(['business', 'fitness', 'education', 'tech', 'salon'].includes(kind) ? ['pricing'] : []), 'cta', 'contact', 'footer'];
  for (const [s, re] of Object.entries(SECTION_ASKS)) if (re.test(prompt) && !order.includes(s)) order.splice(order.indexOf('cta'), 0, s);
  const site = {
    version: 1, name, kind, emoji: k.emoji,
    theme: { ...k.theme },
    seo: { title: name, description: k.sub },
    sections: order.map((s) => SECTION_LIBRARY[s].make(name, k)),
  };
  if (topic && generic) { // no invented numbers or reviews for a subject we know nothing about
    if (!SECTION_ASKS.testimonials.test(prompt)) site.sections = site.sections.filter((x) => x.type !== 'testimonials');
    for (const x of site.sections) x.elements = x.elements.filter((e) => e.kind !== 'stats');
  }
  if (is3D(prompt)) make3D(site);
  return site;
}

/** Turn a site into a 3D experience: 3D model in the hero, 3D entrances, tilt cards, 3D grid floor, scroll-driven 3D sections. */
export function make3D(site) {
  const emoji = site.emoji || (KINDS[site.kind] || KINDS.business).emoji;
  for (const s of site.sections) {
    if (s.type === 'hero') {
      s.anim = { ...s.anim, bgEffect: '3d-grid' };
      const i = s.elements.findIndex((e) => e.kind === 'icon' || e.kind === 'model3d');
      const m = el('model3d', { src: '', emoji, autoRotate: true, ar: true }, { col: 1 }, { in: 'zoom-in', dur: 1.2, delay: 0.2 });
      if (i >= 0) { if (s.elements[i].kind !== 'model3d') s.elements[i] = m; } else s.elements.push(m);
      s.elements.forEach((e) => { if (e.kind === 'heading') e.anim = { ...e.anim, in: 'rise-3d', dur: 1 }; });
    } else if (s.type !== 'navbar' && s.type !== 'footer') {
      s.anim = { ...s.anim, scroll3d: true };
    }
    s.elements.forEach((e) => {
      if (['card', 'quote', 'price', 'image'].includes(e.kind)) e.anim = { ...e.anim, hover: 'tilt3d', in: e.kind === 'image' ? 'rise-3d' : 'flip-3d' };
    });
  }
  return site;
}

function defaultName(kind) {
  return { business: 'Brightway', restaurant: 'Sweet Crumbs', pet: 'PetHealer', portfolio: 'Little Studio', fitness: 'Iron Pulse', salon: 'Glow Studio', shop: 'ShopNest', education: 'GyanGuru', event: 'Our Wedding', travel: 'Wanderlust', medical: 'CareWell Clinic', tech: 'Nimbus AI' }[kind] || 'My Website';
}

export function kindProfile(site) { return KINDS[site.kind] || KINDS.business; }
