/**
 * Chart agent: reads each whole story, decides whether it holds one honest chart, and
 * has it drawn and checked before the video is assembled.
 *
 * Steps per story:
 *   1. analyst  — reads the article and the original source, returns a drawing brief:
 *                 chart type, title, unit, values, and a verbatim quote for every value;
 *   2. code     — looks every quote and number up in the article (chart-facts.js);
 *   3. reviewer — a second, separate call that only tries to find what is misleading.
 * Then all approved charts are drawn as stills (Remotion ChartSheet) and a vision model
 * reads the numbers back from the picture. What fails anywhere is not shown.
 *
 * The brief goes to our own chart components, not to an image model: those redraw
 * digits and bar lengths by eye, and a wrong bar in the news is worse than no bar.
 */
import fs from 'fs/promises';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { callLLMJson } from './llm-helper.js';
import { valueHasEvidence, currencyOf } from './chart-facts.js';

const run = promisify(execFile);
const MAX_ARTICLE_CHARS = 5000;
const BUDGET_MS = 8 * 60_000; // a drained LLM pool must not stall the render
let deadline = 0;

/**
 * gpt-oss-120b first: on the 26.12 stories it said "one number, no chart" where the lite
 * Gemini kept proposing unusable ones. Its free pool is 8k tokens a minute, so wait it out.
 */
async function ask(system, user, options) {
  for (;;) {
    try {
      return await callLLMJson(system, user, { ...options, prefer: 'groq' });
    } catch (e) {
      const wait = /try again in (?:(\d+)m)?([\d.]+)s/.exec(e.message);
      const ms = wait ? (Number(wait[1] || 0) * 60 + Number(wait[2]) + 1) * 1000 : 0;
      if (!ms || ms > 90_000 || Date.now() + ms > deadline) throw e;
      await new Promise((r) => setTimeout(r, ms));
    }
  }
}

/** Could these numbers make a chart at all? Two of one kind, or a percentage. */
export function chartable(corpus) {
  const kinds = {};
  for (const n of corpus.numbers) {
    if (n.word) continue;
    if (n.percent) return true;
    if (!n.currency && n.value === n.base && n.base >= 1900 && n.base <= 2100) continue; // a year
    (kinds[n.currency || 'count'] ||= new Set()).add(n.value);
  }
  return Object.values(kinds).some((s) => s.size >= 2);
}

const ANALYST = `You are the chart editor of a Norwegian TV news digest. Read ONE story and decide whether it contains ONE honest chart.

Most stories do NOT. "chart": null is the normal, correct answer. A chart needs at least two numbers that
measure THE SAME THING in THE SAME UNIT (two years, two countries, two companies, a result and its target),
or one percentage that is itself the news.

NEVER:
- estimate, calculate, round or recall a number. "Nearly halved" is not a number.
- compare the same amount in two currencies.
- compare a part with an unrelated number, a rate per minute with a rate per day, or counts of different things.
- chart research jargon (F1 score, benchmark or dataset names) an ordinary TV viewer cannot understand.
- drop a qualifier: if the article says "under 98 percent", the title must say "under" too.
- compare a part with the total that contains it (18 of 200 startups): that is not a comparison.
- shorten away what is measured: "90 % of refining capacity" is not "90 % of the metals".
- chart something the VOICEOVER does not talk about.
- chart version numbers, dates, prices of unrelated things or list lengths.

TYPES:
- "sequentialBars": 2-6 values of one metric (years, countries, companies)
- "ratioBars": exactly 2 values where the difference in size is the point
- "lineTrend": 3-8 values over time, in time order
- "compositionStrip": percentages that are parts of one whole
- "percentRing": ONE percentage that is the news (one value; its label says what it measures)
- "targetOverrun": a result against a stated goal, limit or forecast (first value = result, second = target)

Return JSON:
{"reasoning": "one sentence: which numbers measure the same thing, or why there is no chart",
 "chart": null | {
   "type": "...",
   "title": "Norwegian Bokmål, max 42 characters, says what is measured (no conclusion the article does not draw)",
   "unit": "short Norwegian unit, max 12 characters: \\"mrd. dollar\\", \\"mill. kr\\", \\"%\\", \\"dager\\"",
   "values": [{"label": "Norwegian, max 20 characters", "value": 12.5, "quote": "VERBATIM fragment of the article containing this number, 5-25 words, in the article's language"}],
   "cue": "3-8 words copied VERBATIM from the VOICEOVER at the moment the chart should appear"
 }}
"value" is given in the unit: 8.5 billion dollars with unit "mrd. dollar" is 8.5.`;

const REVIEWER = `You are a sceptical fact checker. You get a news article, its voiceover and a chart made from the article. The numbers are already verified; you check the WORDS around them. Answer every question, in this order:
- "measured": for each value, what exactly its quote measures (share of WHAT, count of WHAT, who, when).
- "viewer_reads": what a viewer who sees only the title, labels and unit will believe is measured.
- "same_meaning": false if a word that changes the meaning is missing (90 % of refining capacity is not 90 % of the metals; "below 98 %" is not 98 %), or if the title describes another set of things than the values.
- "comparable": false if the values are different things, or one value is a part and the other is the total that contains it. For one single percentage: true.
- "voiceover_topic": false if the voiceover never talks about what the chart measures.
- "reason": one short sentence.
Return JSON: {"measured": [..], "viewer_reads": "..", "same_meaning": true|false, "comparable": true|false, "voiceover_topic": true|false, "reason": ".."}`;

const TYPES = { sequentialBars: [2, 6], ratioBars: [2, 2], lineTrend: [3, 8], compositionStrip: [2, 6], percentRing: [1, 1], targetOverrun: [2, 2] };

/** The brief as the matching component's data. */
function toMotionData(c) {
  const items = c.values.map((v) => ({ label: v.label, value: v.value }));
  switch (c.type) {
    case 'ratioBars': return { title: c.title, unit: c.unit, a: items[0], b: items[1] };
    case 'lineTrend': return { title: c.title, unit: c.unit, points: items, conclusion: `${items[0].label} – ${items.at(-1).label}` };
    case 'compositionStrip': return { title: c.title, items };
    case 'percentRing': return { value: items[0].value, label: c.title };
    case 'targetOverrun': return { label: c.title, unit: c.unit, value: items[0].value, target: items[1].value };
    default: return { title: c.title, unit: c.unit, items };
  }
}

const words = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Everything code can prove about a brief. Returns a reason to refuse it, or null. */
export function checkBrief(c, corpus, script = null) {
  const range = TYPES[c?.type];
  if (!range) return `unknown chart type "${c?.type}"`;
  if (!Array.isArray(c.values)) return 'no values';
  c.values = c.values.map((v) => { try { return typeof v === 'string' ? JSON.parse(v) : v; } catch { return null; } });
  if (c.values.some((v) => !v || typeof v !== 'object')) return 'values must be objects with label, value and quote';
  for (const v of c.values) v.value = typeof v.value === 'number' ? v.value : Number(String(v.value).replace(',', '.'));
  if (c.values.length < range[0] || c.values.length > range[1]) return `${c.values.length} values for ${c.type}`;
  if (!c.title || String(c.title).length > 60) return 'title missing or too long';
  if (String(c.unit || '').length > 12) return `unit too long: ${c.unit}`;
  if (c.values.some((v) => !Number.isFinite(v.value) || v.value <= 0)) return 'a value is not a positive number';
  if (c.type !== 'percentRing' && c.values.some((v) => !v.label)) return 'a value has no label';
  if (new Set(c.values.map((v) => String(v.label).toLowerCase())).size < c.values.length) return 'two values share a label';
  if (/percent|composition/i.test(c.type)) c.unit = '%';
  if (/percent|composition/i.test(c.type) && c.values.reduce((s, v) => s + v.value, 0) > 100.5) return 'shares add up to more than 100 %';
  if (c.values.length > 1 && c.values.every((v) => v.value === c.values[0].value)) return 'all values are equal';
  // a very small bar beside a huge one shows nothing
  const mags = c.values.map((v) => v.value);
  if (/Bars/.test(c.type) && Math.max(...mags) / Math.min(...mags) > 60) return 'values too far apart for bars';
  // the reviewer let "18 startups | Totalt 200" through twice, so code says no
  if (c.type !== 'compositionStrip' && c.values.length > 1 && c.values.some((v) => /^(totalt?|alle|samlet|hele|sum|i alt)(\s|$)/i.test(String(v.label).trim()))) return 'one value is the total that contains the other: not a comparison';
  if (currencyOf(c.values.map((v) => v.label).join(' '))) return 'labels are currencies: the same amount twice';
  if (script !== null && !words(script).includes(words(c.cue) || '-')) return `the voiceover never says "${c.cue}"; copy the cue from the VOICEOVER`;
  for (const v of c.values) {
    const why = valueHasEvidence({ value: v.value, unit: c.unit, quote: v.quote }, corpus);
    if (/quote is not in the article/.test(why || '')) return `${why}: "${String(v.quote).slice(0, 80)}"; copy one unbroken fragment, no "...", no translation`;
    if (/not in its quote/.test(why || '')) return `${why}; value times unit must equal the number in the quote, so 1.1 million needs the unit "mill." and then 700 000 is 0.7`;
    if (why) return why;
  }
  return null;
}

/** The story for the model: every sentence with a number survives the length limit. */
function articleText(corpus) {
  if (corpus.text.length <= MAX_ARTICLE_CHARS) return corpus.text;
  const head = corpus.text.slice(0, 2500);
  const rest = corpus.text.slice(2500).split(/(?<=[.!?])\s+/).filter((s) => /\d/.test(s) && s.length < 400);
  return `${head}\n[...]\n${[...new Set(rest)].join('\n').slice(0, MAX_ARTICLE_CHARS - 2500)}`;
}

async function chartForStory({ article, script, corpus }, i) {
  const say = (m) => console.log(`  📈 Seg ${i + 1}: ${m}`);
  if (!chartable(corpus)) { say('no two comparable numbers in the story'); return null; }
  const story = `HEADLINE: ${article?.title_no || article?.title_en || ''}\n\nARTICLE AND ORIGINAL SOURCE:\n${articleText(corpus)}\n\nVOICEOVER:\n${script}`;
  let feedback = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const answer = await ask(ANALYST, story + feedback, { maxTokens: 1500, temperature: 0.1 });
    const c = answer?.chart;
    if (!c) { say(`no chart — ${String(answer?.reasoning || '').slice(0, 140)}`); return null; }
    const why = checkBrief(c, corpus, script);
    if (why) {
      say(`refused by code: ${why}`);
      feedback = `\n\nYOUR PREVIOUS CHART WAS REFUSED: ${why}. Fix it using only numbers in the article, or return "chart": null.`;
      continue;
    }
    const verdict = await ask(REVIEWER, `${story}\n\nCHART:\n${JSON.stringify(c, null, 1)}`, { maxTokens: 1200, temperature: 0 });
    const failed = ['same_meaning', 'comparable', 'voiceover_topic'].filter((k) => verdict?.[k] !== true);
    if (failed.length) {
      say(`refused by the reviewer (${failed.join(', ')}): ${verdict?.reason || 'no verdict'}`);
      if (failed.length > 1 || failed[0] !== 'same_meaning') return null;
      feedback = `\n\nYOUR PREVIOUS CHART WAS REFUSED, its words are wrong: ${verdict.reason}. Say exactly what the quote measures, or return "chart": null.`;
      continue;
    }
    say(`✅ ${c.type} "${c.title}": ${c.values.map((v) => `${v.label}=${v.value}`).join(', ')} ${c.unit || ''}`);
    return { effect: c.type, motionData: toMotionData(c), cue: c.cue, values: c.values.map((v) => v.value), evidence: c.values, segment: i };
  }
  return null;
}

/** One entry per story: a checked chart or null. Never throws. */
export async function planCharts(stories) {
  console.log(`\n📈 Chart agent: reading ${stories.length} stories...`);
  deadline = Date.now() + BUDGET_MS;
  const charts = [];
  for (let i = 0; i < stories.length; i++) { // one at a time: the free LLM pools are per minute
    charts.push(await chartForStory(stories[i], i).catch((e) => {
      console.log(`  ⚠️ Seg ${i + 1}: chart agent failed, no chart — ${e.message.slice(0, 160)}`);
      return null;
    }));
  }
  console.log(`  📈 ${charts.filter(Boolean).length}/${stories.length} stories get a chart`);
  return charts;
}

/** Read the numbers back from the drawn picture. null = could not ask. */
async function readBack(file) {
  const key = process.env.GEMINI_FREE_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_FREE_MODEL_LITE || 'gemini-3.1-flash-lite';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [
          { inlineData: { mimeType: 'image/png', data: (await fs.readFile(file)).toString('base64') } },
          { text: 'This is a chart from a Norwegian news video (decimal comma, space between thousands). Return JSON {"numbers":[every number you can read, as plain JSON numbers],"problem":"text cut off, overlapping or unreadable? name it, else empty"}' },
        ] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) return null;
    return JSON.parse((await res.json()).candidates[0].content.parts.map((p) => p.text || '').join(''));
  } catch { return null; }
}

/**
 * Draw every chart before the video is rendered and look at the drawing.
 * Returns the charts that may be shown; the stills stay in `outDir` for a human eye.
 */
export async function drawAndCheckCharts(charts, { remotionDir, outDir, accentColors = [] }) {
  const list = charts.filter(Boolean);
  if (list.length === 0) return charts;
  await fs.mkdir(outDir, { recursive: true });
  const propsFile = path.join(outDir, 'charts.json');
  await fs.writeFile(propsFile, JSON.stringify({ charts: list.map((c) => ({ ...c, accentColor: accentColors[c.segment] || '#FF7A00' })) }, null, 1));
  const frames = path.join(outDir, 'frames');
  try {
    await run('npx', ['remotion', 'render', 'ChartSheet', frames, '--sequence', '--image-format=png', `--frames=0-${list.length - 1}`, `--props=${propsFile}`, '--log=error'],
      { cwd: remotionDir, timeout: 300_000, maxBuffer: 10 * 1024 * 1024 });
  } catch (e) {
    console.log(`  ⚠️ charts could not be drawn, none will be shown: ${String(e.stderr || e.message).slice(-300)}`);
    return charts.map(() => null);
  }
  const files = (await fs.readdir(frames)).filter((f) => f.endsWith('.png')).sort();
  for (let k = 0; k < list.length; k++) {
    const c = list[k];
    const still = path.join(outDir, `chart-${String(c.segment + 1).padStart(2, '0')}-${c.effect}.png`);
    await fs.rename(path.join(frames, files[k]), still);
    const seen = await readBack(still);
    if (!seen) { console.log(`  🖼️ Seg ${c.segment + 1}: drawn, not read back (no vision answer)`); continue; }
    const missing = c.values.filter((v) => !(seen.numbers || []).some((n) => Math.abs(Number(n) - v) <= Math.abs(v) * 0.01));
    if (missing.length) {
      console.log(`  🚫 Seg ${c.segment + 1}: chart dropped, ${missing.join(', ')} cannot be read in the drawing`);
      charts[c.segment] = null;
    } else console.log(`  🖼️ Seg ${c.segment + 1}: drawn and read back correctly${seen.problem ? ` (note: ${seen.problem})` : ''}`);
  }
  await fs.rm(frames, { recursive: true, force: true });
  return charts;
}
