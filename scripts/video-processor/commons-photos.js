/**
 * Free photos of the people and companies in a story, from Wikimedia Commons.
 *
 * The search backend is often busy and the API throttles bursts (HTTP 429), so requests
 * are sequential, spaced, and honour Retry-After. Every failure means "no photo", never
 * a failed render.
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const API = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'daily-digest-photo-lookup/1.0';
const SPACING_MS = 3000;
const BUDGET_MS = 6 * 60_000; // the whole run, so a throttled API cannot stall the render
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Commercial use and changes allowed. No NC, no ND.
const LICENCE_OK = /^(cc0|public domain|cc by(-sa)? \d)/i;
const NOT_A_PHOTO = /logo|signature|\bmap\b|chart|diagram|screenshot|caricature|cartoon|statue|mural|protest|poster|mugshot|wax|painting|drawing|book|graph|\bvan\b|\bbus\b|shuttle|view from|\bfruit\b/i;
const COMPANY_PLACE = /headquarter|\bhq\b|office|building|campus|store|spheres|data ?cent(er|re)|booth|disrupt/i;
// Short acronyms are shared by strangers (NTNU is also a university in Taiwan).
const KNOWN_ACRONYMS = new Set(['AWS', 'ASML', 'IBM', 'AMD', 'SAP', 'NVIDIA']);
const isAmbiguous = (name) => /^[\p{Lu}\d]{2,5}$/u.test(name) && !KNOWN_ACRONYMS.has(name);
const MAX_AGE_YEARS = 10;

let lastCall = 0;

async function api(params, deadline) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const wait = lastCall + SPACING_MS - Date.now();
    if (wait > 0) await sleep(wait);
    if (Date.now() > deadline) throw new Error('time budget used up');
    lastCall = Date.now();
    const res = await fetch(`${API}?${new URLSearchParams({ format: 'json', action: 'query', ...params })}`, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 429 || res.status >= 500) {
      await sleep(Math.min(60, Number(res.headers.get('retry-after')) || 10) * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) { // e.g. cirrussearch-too-busy-error
      await sleep(8000);
      continue;
    }
    return data;
  }
  throw new Error('busy');
}

const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** Pure filter: which API pages are usable photos of `name`, best first. */
export function pickCommonsPhotos(pages, name, kind, now = new Date()) {
  const wholeName = new RegExp(`(^|[^\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?! Jr)($|[^\\p{L}\\p{N}])`, 'iu');
  const out = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const title = p.title.replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ');
    const meta = info.extmetadata || {};
    const licence = strip(meta.LicenseShortName?.value);
    if (!/^image\/(jpeg|png)$/.test(info.mime || '')) continue;
    if (!LICENCE_OK.test(licence) || !wholeName.test(title) || NOT_A_PHOTO.test(title)) continue;
    // A company name alone also matches fruit, villages and people: the title must open
    // with the name and show a place the company owns.
    if (kind === 'company' && !(title.toLowerCase().startsWith(name.toLowerCase())
      && (COMPANY_PLACE.test(title) || /^apple park\b/i.test(title)))) continue;
    const ratio = info.width / info.height;
    if (info.width < 750 || ratio < 0.9 || ratio > 2.2) continue; // tall shots lose the head in 16:9, panoramas show a sliver
    const year = Number((strip(meta.DateTimeOriginal?.value).match(/\b(19|20)\d\d\b/) || [])[0]) || 0;
    if (!year || now.getFullYear() - year > MAX_AGE_YEARS) continue;
    const artist = strip(meta.Artist?.value).replace(/\s+from\s.*$/i, '').slice(0, 45) || 'ukjent';
    out.push({
      url: info.thumburl || info.url,
      page: info.descriptionurl || '',
      title, year,
      sharp: info.width >= 1600 ? 1 : 0,
      credit: `${artist} / Wikimedia Commons, ${licence}`,
    });
  }
  return out.sort((a, b) => b.sharp - a.sharp || b.year - a.year);
}

/**
 * @param {Array<{people:string[], companies:string[]}>} stories
 * @returns {Promise<Record<number, Array<{file:string, credit:string, page:string}>>>}
 */
export async function downloadCommonsPhotos(stories, publicDir) {
  const deadline = Date.now() + BUDGET_MS;
  const result = {};
  const cache = new Map();
  for (let i = 0; i < stories.length; i++) {
    result[i] = [];
    const wanted = [
      ...(stories[i].people || []).filter((n) => /\S+\s+\S+/.test(n)).slice(0, 2).map((name) => ({ name, kind: 'person' })),
      ...(stories[i].companies || []).filter((n) => !isAmbiguous(n)).slice(0, 3).map((name) => ({ name, kind: 'company' })),
    ];
    for (const { name, kind } of wanted) {
      if (result[i].length >= 3) break;
      try {
        if (!cache.has(name)) {
          const suffix = kind === 'company' ? ' building' : '';
          const data = await api({
            generator: 'search', gsrnamespace: '6', gsrlimit: '50',
            gsrsearch: `intitle:"${name.replace(/"/g, '')}"${suffix} filetype:bitmap`,
            prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1920',
            iiextmetadatafilter: 'LicenseShortName|Artist|DateTimeOriginal',
          }, deadline);
          cache.set(name, pickCommonsPhotos(Object.values(data.query?.pages || {}), name, kind));
        }
        const photos = cache.get(name).slice(0, kind === 'person' ? 2 : 1);
        for (const [n, ph] of photos.entries()) {
          const res = await fetch(ph.url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
          if (!res.ok) { console.log(`[commons]   ${name}: download HTTP ${res.status}`); continue; }
          const file = `commons_${i}_${name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)}_${n}.jpg`;
          await writeFile(join(publicDir, file), Buffer.from(await res.arrayBuffer()));
          result[i].push({ file, credit: ph.credit, page: ph.page });
          console.log(`[commons]   ✅ ${file}: "${ph.title}" (${ph.year}) — ${ph.credit}`);
        }
        if (photos.length === 0) console.log(`[commons]   ${name}: nothing suitable`);
      } catch (e) {
        console.log(`[commons]   ${name}: ${e.message}`);
      }
    }
  }
  return result;
}
