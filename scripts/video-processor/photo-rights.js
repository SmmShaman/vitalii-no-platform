/**
 * Photo rights gate for the daily digest (owner rule, 2026-12-27).
 *
 * A rendered video holds a COPY of every picture in it, so a picture is used only when
 * we know whose it is:
 *   - our own pictures (R2)                              → used, no credit
 *   - pictures of the company/institution in the story   → used, credited
 *   - free licences (Unsplash, Pexels, Commons…)         → used, credited
 *   - news agencies and publishers' own photographers    → never used
 *   - no visible credit on a news site                   → never used (unknown = not ours)
 * Norwegian media are refused outright, whatever the caption says.
 */

/** Hosts whose pages belong to the company/institution itself → credit name. */
const ORG_HOSTS = {
  'machinelearning.apple.com': 'Apple',
  'apple.com': 'Apple',
  'aws.amazon.com': 'AWS',
  'azure.microsoft.com': 'Microsoft',
  'microsoft.com': 'Microsoft',
  'databricks.com': 'Databricks',
  'snowflake.com': 'Snowflake',
  'openai.com': 'OpenAI',
  'anthropic.com': 'Anthropic',
  'engineering.fb.com': 'Meta',
  'about.fb.com': 'Meta',
  'deepmind.google': 'Google DeepMind',
  'blog.google': 'Google',
  'research.google': 'Google',
  'blogs.nvidia.com': 'NVIDIA',
  'nvidia.com': 'NVIDIA',
  'huggingface.co': 'Hugging Face',
  'blog.n8n.io': 'n8n',
  'stripe.com': 'Stripe',
  'intel.com': 'Intel',
  'palantir.com': 'Palantir',
  'github.blog': 'GitHub',
  'regjeringen.no': 'Regjeringen',
  'skatteetaten.no': 'Skatteetaten',
};

const INSTITUTIONS = /norwegian customs|tolletaten|mattilsynet|skatteetaten|regjeringen|departementet|european commission|\bnasa\b|\besa\b|white house|\bntnu\b|\bsintef\b/i;
const FREE_LICENCE = /unsplash|pexels|pixabay|wikimedia|creative commons|\bcc[ -](by|0)\b|public domain/i;
const AGENCY = /\bntb\b|scanpix|reuters|\bafp\b|\bap\b|associated press|getty|shutterstock|istock|alamy|\bdpa\b|\bpti\b|\bepa\b|bloomberg|\bzuma\b|\bsipa\b|xinhua|anadolu|ritzau|imago|image point|adobe stock|depositphotos|dreamstime/i;

const NORWEGIAN_MEDIA = ['e24.com', 'nettavisen.com', 'tek.com'];

const OWN_HOSTS = [
  'pub-612755c33acf4a878ca21c80dcd5cbe8.r2.dev',
  'pub-7661840103ab403f956452c3a70df9de.r2.dev',
  'vitalii.no',
];
const FREE_HOSTS = ['images.pexels.com', 'images.unsplash.com', 'upload.wikimedia.org'];

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
}
const under = (host, domain) => host === domain || host.endsWith(`.${domain}`);

/** Our own picture, or one from a library with a free licence: safe without a caption. */
export function isSafeImageUrl(url) {
  const host = hostOf(url);
  return !!host && [...OWN_HOSTS, ...FREE_HOSTS].some((h) => under(host, h));
}

/** Whose page is this: { kind: 'org' | 'norwegian-media' | 'news', name }. */
export function classifySource(articleUrl) {
  const host = hostOf(articleUrl);
  for (const [domain, name] of Object.entries(ORG_HOSTS)) {
    if (under(host, domain)) return { kind: 'org', name };
  }
  if (host.endsWith('.no') || NORWEGIAN_MEDIA.some((h) => under(host, h))) {
    return { kind: 'norwegian-media', name: host };
  }
  return { kind: 'news', name: host };
}

function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** File name without size suffix and extension: the same photo in any crop. */
function imageStem(url) {
  const file = decodeEntities(url).split(/[?#]/)[0].split('/').pop() || '';
  return file.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+x\d+$/, '').replace(/-scaled$/, '');
}

const CREDIT_LABEL = /(?:image|photo|picture|foto|bilde|illustration|illustrasjon)?\s*(?:credits?|by|photo|foto|image|bilde|illustration|illustrasjon)\s*:\s*/i;

/**
 * The credit printed next to this picture on its page ('' when there is none).
 * Looks from the picture's <img> tag up to the next picture.
 */
export function findCredit(html, imageUrl) {
  const stem = imageStem(imageUrl);
  if (stem.length < 4) return '';
  const clean = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const m of clean.matchAll(/<img\b[^>]*>/gi)) {
    if (!m[0].includes(stem)) continue;
    let after = clean.slice(m.index + m[0].length, m.index + m[0].length + 4000);
    const nextImg = after.search(/<img\b/i);
    if (nextImg >= 0) after = after.slice(0, nextImg);
    const text = decodeEntities(after.replace(/<[^>]*>/g, '\n')).replace(/[ \t]+/g, ' ');
    const label = text.match(CREDIT_LABEL);
    if (!label) continue;
    const line = text.slice(label.index + label[0].length).trim().split('\n')[0];
    const credit = line.replace(/[\s./|,]+$/, '').replace(/^(photo|foto|image)\s+(by|av)\s+/i, '').trim();
    if (credit) return credit.slice(0, 120);
  }
  return '';
}

/**
 * May this picture from an article page go into the video, and under what credit?
 * @param {{kind:string,name:string}} source - classifySource() of the page
 * @param {string} credit - findCredit() result
 * @param {string[]} subjects - companies/organisations the story is about
 * @returns {{ok:boolean, credit?:string, reason:string}}
 */
export function judgePhoto(source, credit, subjects = []) {
  if (source.kind === 'norwegian-media') return { ok: false, reason: 'Norwegian media' };
  if (AGENCY.test(credit)) return { ok: false, reason: `agency: ${credit}` };
  if (FREE_LICENCE.test(credit)) return { ok: true, credit, reason: 'free licence' };
  if (INSTITUTIONS.test(credit)) return { ok: true, credit, reason: 'institution' };

  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const c = norm(credit);
  if (source.kind === 'org') {
    if (!credit || c.includes(norm(source.name))) return { ok: true, credit: source.name, reason: 'own page of the organisation' };
    return { ok: false, reason: `other author: ${credit}` };
  }
  if (!credit) return { ok: false, reason: 'no credit on a news site' };
  // The publication itself can be the subject of a story; its photos stay its own.
  const siteName = norm(source.name.split('.').slice(-2, -1)[0] || '');
  const isSubject = subjects.some((s) => norm(s) === c && norm(s).replace(/ /g, '') !== siteName);
  if (isSubject) return { ok: true, credit, reason: 'photo of the company in the story' };
  return { ok: false, reason: `publisher or photographer: ${credit}` };
}
