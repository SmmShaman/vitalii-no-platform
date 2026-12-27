/**
 * Is this number really in the article?
 *
 * Why (2026-12-27): the digest of 26.12 showed a "20 → 90, +350 %" trend and a bitcoin
 * price of "100 thousand dollars at New Year" that no source mentions. Models invent
 * figures when an effect asks for them, so every number that reaches the screen is
 * looked up in the article text by code, not by another model.
 */

const SCALES = [
  [/^(trillion(er)?|trn|billioner?)$/i, 1e12], // Norwegian "billion" = English "trillion"; see parseScale
  [/^(milliard(er)?|mrd|bn)$/i, 1e9],
  [/^(million(er|s)?|mill|mln|m)$/i, 1e6],
  [/^(tusen|thousand|k)$/i, 1e3],
];

const WORD_NUMBERS = Object.fromEntries([
  ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'].map((w, i) => [w, i + 1]),
  ...['to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten',
    'femten', 'seksten', 'sytten', 'atten', 'nitten', 'tjue'].map((w, i) => [w, i + 2]),
  ['syv', 7],
]);

const CURRENCIES = [
  ['usd', /\$|\bdollars?\b|\busd\b/i],
  ['eur', /€|\beuros?\b|\beur\b/i],
  ['gbp', /£|\bpund\b|\bpounds?\b|\bgbp\b/i],
  ['nok', /\bkr\b|\bkroner\b|\bkrone\b|\bnok\b/i],
];

export const currencyOf = (text) => CURRENCIES.find(([, re]) => re.test(String(text || '')))?.[0] || null;
const isPercent = (text) => /%|\bprosent(poeng)?\b|\bper ?cent\b/i.test(String(text || ''));

function parseScale(word, language) {
  const w = String(word || '').replace(/\.$/, '');
  if (/^billion$/i.test(w)) return language === 'no' ? 1e12 : 1e9;
  return SCALES.find(([re]) => re.test(w))?.[1] || 1;
}

/** "35 000", "35,000", "40.000", "1,1", "8.5" → number. */
export function parseNumber(raw, language) {
  let s = String(raw).replace(/[\s\u00a0\u202f]/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) {
    // "1,234" is a thousand in English; "0,206" and "1,234" in Norwegian are decimals
    const comma = s.includes(',');
    if (!(comma && language === 'no') && !/^0/.test(s)) return Number(s.replace(/[.,]/g, ''));
  }
  if (/^\d{1,3}(,\d{3})+\.\d+$/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s.replace(',', '.'));
}

const MENTION = /([$€£]\s?)?(?<![\d.,\p{L}])(\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)*)(?:[ \u00a0\u202f-]?(trillion|billion(?:er)?|milliard(?:er)?|million(?:er|s)?|thousand|tusen|mrd\.?|mill\.?|mln|bn|[mk])(?!\p{L}))?([ \u00a0\u202f]?(?:%|prosent(?:poeng)?|per ?cent|dollars?|euros?|kroner|kr|pund|pounds?|usd|eur|nok)(?!\p{L}))?/giu;

/** Every number in a text with its magnitude, currency and percent flag. */
export function numbersIn(text, language = 'no') {
  const out = [];
  const src = String(text || '');
  for (const m of src.matchAll(MENTION)) {
    const base = parseNumber(m[2], language);
    if (!Number.isFinite(base)) continue;
    const near = `${m[1] || ''} ${m[4] || ''}`;
    out.push({ raw: m[0].trim(), base, value: base * parseScale(m[3], language), currency: currencyOf(near), percent: isPercent(near) });
  }
  for (const m of src.matchAll(/\p{L}+/gu)) {
    const n = WORD_NUMBERS[m[0].toLowerCase()];
    if (n) out.push({ raw: m[0], base: n, value: n, currency: null, percent: false, word: true });
  }
  return out;
}

const same = (a, b) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 0.001);

export const flatten = (s) => String(s || '').toLowerCase()
  .replace(/&amp;/g, '&').replace(/[«»“”„"'’‘`]/g, '').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/[–—]/g, '-').trim();

/** The article as the code sees it: our own text plus the original source. */
export function buildCorpus(article, sourceText = '') {
  const strip = (s) => String(s || '').replace(/\]\([^)]*\)/g, ' ').replace(/<[^>]+>/g, ' ');
  const no = [article?.title_no, article?.content_no].map(strip).join('\n');
  const en = [article?.title_en, article?.content_en].map(strip).join('\n');
  const orig = `${strip(article?.original_content)}\n${strip(sourceText)}`;
  const origLang = /[æøå]|\b(og|ikke|som)\b/i.test(orig.slice(0, 3000)) ? 'no' : 'en';
  return {
    text: `${no}\n${en}\n${orig}`,
    flat: flatten(`${no}\n${en}\n${orig}`),
    numbers: [...numbersIn(no, 'no'), ...numbersIn(en, 'en'), ...numbersIn(orig, origLang)],
  };
}

/** Is the quote verbatim in the article, and does it contain this value in this unit? */
export function valueHasEvidence({ value, unit, quote }, corpus) {
  const q = flatten(quote);
  if (q.length < 8 || !corpus.flat.includes(q)) return 'quote is not in the article';
  const scale = String(unit || '').split(/[\s/]+/).map((w) => parseScale(w, 'no')).find((s) => s > 1) || 1;
  const want = Number(value) * scale;
  const cur = currencyOf(unit), pct = isPercent(unit);
  // money must be named as money in the unit, and a percentage as a percentage
  const hit = ['no', 'en'].some((lang) => numbersIn(quote, lang).some((n) => same(n.value, want)
    && n.percent === pct && (n.currency === cur || (!n.currency && cur && currencyOf(quote) === cur))));
  return hit ? null : `${value} ${unit || ''} is not in its quote`;
}

/** Numbers in on-screen text (a title, a tag, a card) that the article never mentions. */
export function unsupportedNumbers(data, corpus) {
  const strings = [];
  const walk = (v, key) => {
    if (typeof v === 'number') strings.push(String(v).replace('.', ','));
    else if (typeof v === 'string') strings.push(v);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!['region', 'activeIndex', 'x', 'y'].includes(k)) walk(x, k); });
  };
  walk(data);
  return strings.flatMap((s) => numbersIn(s, 'no')).filter((n) => !n.word)
    .filter((n) => !corpus.numbers.some((c) => same(c.value, n.value) || same(c.base, n.base)))
    .map((n) => n.raw);
}

// Shapes that compare or add up numbers. Only the chart agent may draw these: it is
// the one that brings a quote for every value.
export const CHART_EFFECTS = new Set(['sequentialBars', 'ratioBars', 'lineTrend', 'compositionStrip', 'targetOverrun',
  'groupedBars', 'costLedger', 'cardCounter', 'quadrantPositioning', 'splitScreen', 'dataDashboard', 'photoCompareSlider']);

/** Why an effect chosen by the editor or the visual director may not be shown, or null. */
export function rejectEffect(effect, data, corpus) {
  if (CHART_EFFECTS.has(effect)) return 'charts come from the chart agent only';
  if (effect === 'timelineNodes' || effect === 'progressTimeline') {
    const nodes = effect === 'timelineNodes' ? (data?.nodes || []).map((n) => String(n?.date || '')) : (data?.milestones || []).map(String);
    const loose = nodes.find((n) => !/\d/.test(n) || (effect === 'timelineNodes' && !corpus.flat.includes(flatten(n))));
    if (loose !== undefined) return `no such date in the article: "${loose}"`;
  }
  if (effect === 'percentRing') {
    const v = Number(String(data?.value ?? '').replace(',', '.').replace('%', ''));
    if (!corpus.numbers.some((n) => n.percent && same(n.base, v))) return `${data?.value} % is not in the article`;
    // the threshold is a second claim: keep it only when the article states it
    if (data.threshold != null && unsupportedNumbers({ t: Number(data.threshold) }, corpus).length) delete data.threshold;
  }
  const bad = unsupportedNumbers(data, corpus);
  return bad.length ? `numbers not in the article: ${bad.join(', ')}` : null;
}
