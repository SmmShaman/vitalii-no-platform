#!/usr/bin/env node
/**
 * check-story.cjs — is vo-scripts/feature-vo/story-<id>.json an episode, or the article again?
 *
 * Mechanical half of the scenario gate (2026-12-25): shape, facts with a verbatim quote,
 * lengths, retelling, language, an image no earlier episode used. Whether the story is
 * any good is judged by the script editor (a second agent), not here.
 *
 * Usage:  node tools/check-story.cjs <id> [--story file] [--facts file]
 *         facts = out/factory/facts-<id>.json, written by the factory from the features table
 * Exit 0 = fine, 1 = problems on stdout, 2 = the check could not run.
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const VO = path.join(ROOT, "vo-scripts/feature-vo");

const ROLES = ["want", "old", "change", "again", "end"];
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const words = (s) => String(s || "").toLowerCase().replace(/[’]/g, "'").match(/[a-z0-9']+/g) || [];
const flat = (s) => String(s || "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
/** "sixty" and "60" are the same number; "one" is an article more often than a count. */
const numbers = (s) => new Set(words(s).map((w) => (/^\d+$/.test(w) ? Number(w) : NUM[w])).filter((n) => n !== undefined && n !== 1));
const STOP = new Set("a an the of to in on for and or but with from by at is are was were be been it its this that now then so".split(" "));

function main() {
  const args = process.argv.slice(2);
  const opt = (n) => {
    const i = args.indexOf(n);
    return i < 0 ? null : args.splice(i, 2)[1];
  };
  const storyArg = opt("--story");
  const factsArg = opt("--facts");
  const id = args[0];
  if (!id) throw new Error("usage: check-story.cjs <id>");
  const storyPath = storyArg || path.join(VO, `story-${id}.json`);
  const factsPath = factsArg || path.join(ROOT, `out/factory/facts-${id}.json`);
  const facts = JSON.parse(fs.readFileSync(factsPath, "utf8"));
  const source = flat(Object.values(facts.text).join(" \n "));
  const out = [];
  const bad = (at, msg) => out.push(`${at}: ${msg}`);
  const done = () => {
    [...new Set(out)].forEach((l) => console.log(l));
    return out.length ? 1 : 0;
  };

  if (!fs.existsSync(storyPath)) return bad("story", `missing: ${path.relative(ROOT, storyPath)}`), done();
  let s;
  try {
    s = JSON.parse(fs.readFileSync(storyPath, "utf8"));
  } catch (e) {
    return bad("story", `not valid JSON: ${e.message}`), done();
  }
  const text = (at, v, max, min = 1) => {
    if (typeof v !== "string" || v.trim().length < min) return bad(at, "is missing"), "";
    if (v.length > max) bad(at, `cut ${v.length - max} characters (max ${max})`);
    return v;
  };
  if (s.id !== id) bad("id", `must be "${id}"`);
  text("episode", s.episode, 34);
  text("logline", s.logline, 120);
  text("product.name", s.product && s.product.name, 22);
  text("product.gloss", s.product && s.product.gloss, 60);
  text("who", s.who, 80);
  text("want", s.want, 120);
  text("set", s.set, 120);
  text("image.object", s.image && s.image.object, 24);
  text("image.what", s.image && s.image.what, 140);
  if (!Array.isArray(s.staging) || !s.staging.length) bad("staging", "list what is invented for the story (people, hour, metaphors)");

  // ── facts ──
  const claims = Array.isArray(s.claims) ? s.claims : [];
  if (claims.length < 2) bad("claims", "at least two facts, one about the old way and one about the change");
  const ids = new Set();
  claims.forEach((c, i) => {
    const at = `claims[${i}]`;
    if (!c || typeof c !== "object") return bad(at, "must be an object {id, say, quote}");
    text(`${at}.id`, c.id, 6);
    text(`${at}.say`, c.say, 140);
    ids.add(c.id);
    const q = flat(text(`${at}.quote`, c.quote, 240));
    if (q && words(q).length < 3) bad(`${at}.quote`, "too short to prove anything, quote at least three words");
    else if (q && !source.includes(q)) bad(`${at}.quote`, `is not in the feature text word for word: "${String(c.quote).slice(0, 70)}"`);
  });

  // ── beats ──
  const beats = Array.isArray(s.beats) ? s.beats : [];
  if (beats.length < 5 || beats.length > 7) bad("beats", `${beats.length} beats, use 5 or 6 (7 at most)`);
  const roles = beats.map((b) => b && b.role);
  for (const r of ROLES) if (!roles.includes(r)) bad("beats", `no beat with role "${r}"`);
  const order = roles.map((r) => ROLES.indexOf(r));
  if (order.includes(-1)) bad("beats", `role must be one of ${ROLES.join(", ")}`);
  else if (order.some((o, i) => i && o < order[i - 1])) bad("beats", `roles must run ${ROLES.join(" → ")}, got ${roles.join(", ")}`);
  if (roles.filter((r) => r === "want").length > 1 || roles.filter((r) => r === "end").length > 1) bad("beats", '"want" and "end" are one beat each');
  const used = new Set();
  const quoted = numbers(claims.map((c) => (c && c.quote) || "").join(" "));
  const staged = numbers((s.staging || []).join(" "));
  let total = 0;
  beats.forEach((b, i) => {
    if (!b || typeof b !== "object") return bad(`beats[${i}]`, "must be an object");
    const at = b.beat || `beats[${i}]`;
    if (b.beat !== `b${i + 1}`) bad(at, `must be named "b${i + 1}"`);
    const see = text(`${at}.see`, b.see, 420, 40);
    const voice = text(`${at}.voice`, b.voice, 190, 8);
    const n = words(voice).length;
    total += n;
    if (n > 22) bad(`${at}.voice`, `${n} words, 20 at most`);
    for (const u of Array.isArray(b.uses) ? b.uses : (bad(`${at}.uses`, "must be a list of claim ids"), [])) ids.has(u) ? used.add(u) : bad(`${at}.uses`, `no claim "${u}"`);
    if (/\b(text|words?|caption|title|label|headline|bullet|list|icon|diagram|split.?screen|infographic)s?\b[^.]{0,24}\b(appears?|shows?|fades?|pops?|slides?|displays?|reads?)\b/i.test(see))
      bad(`${at}.see`, "describes text or a slide appearing. Say what a person or an object DOES");
    if (/split.?screen|side by side/i.test(see)) bad(`${at}.see`, "no split screen: play the two situations one after the other");
    for (const v of numbers(voice)) if (!quoted.has(v) && !staged.has(v)) bad(`${at}.voice`, `the number ${v} is in no claim quote and not declared in staging`);
    if (/[a-z][A-Z]|_|\.(js|ts|tsx|py|java)\b|\(\)/.test(voice)) bad(`${at}.voice`, "a code name in the narration");
    for (const [k, v] of [["see", see], ["voice", voice]]) {
      if (/[\u0400-\u04FF]/.test(v)) bad(`${at}.${k}`, "Cyrillic, write it in English");
      if (/[<>]/.test(v)) bad(`${at}.${k}`, "no < or >");
    }
    // seven words in a row out of the article = reading it aloud
    const w = words(voice);
    const src = ` ${words(source).join(" ")} `;
    for (let k = 0; k + 7 <= w.length; k++)
      if (src.includes(` ${w.slice(k, k + 7).join(" ")} `)) {
        bad(`${at}.voice`, `reads the article aloud: "${w.slice(k, k + 7).join(" ")}"`);
        break;
      }
  });
  const name = flat(s.product && s.product.name);
  if (beats[0] && name && !flat(beats[0].voice).includes(name)) bad("b1.voice", `must name the product ("${s.product.name}") and say what it is`);
  if (beats.length && (total < 55 || total > 95)) bad("beats", `${total} spoken words in all, use 65 to 85`);
  for (const c of ids) if (!used.has(c)) bad("claims", `"${c}" is used by no beat: show it or drop it`);
  beats.filter((b) => b && b.role === "change" && !(b.uses || []).length).forEach((b) => bad(`${b.beat}.uses`, "the change must stand on a claim"));

  // ── no two episodes with one picture ──
  const obj = new Set(words(s.image && s.image.object).filter((w) => !STOP.has(w)));
  for (const f of fs.readdirSync(VO)) {
    const m = /^story-(.+)\.json$/.exec(f);
    if (!m || m[1] === id) continue;
    try {
      const o = JSON.parse(fs.readFileSync(path.join(VO, f), "utf8"));
      const same = words(o.image && o.image.object).filter((w) => obj.has(w));
      if (same.length) bad("image.object", `episode ${m[1]} already owns "${o.image.object}", find another picture`);
      if (flat(o.episode) === flat(s.episode)) bad("episode", `episode ${m[1]} has the same title`);
    } catch {
      /* a broken neighbour is not this story's problem */
    }
  }
  return done();
}

try {
  process.exitCode = main();
} catch (e) {
  console.error("check-story could not run:", e.message || e);
  process.exitCode = 2;
}
