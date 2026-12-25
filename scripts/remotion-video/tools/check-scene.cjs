#!/usr/bin/env node
/**
 * check-scene.cjs — is shots/<id>.scene.json a clip that can be rendered and read?
 *
 * Runs the SAME planClip() as <SceneClip>, so the text that fits here fits in the
 * render, plus the rules a plan cannot know: variety, language, the last beat.
 *
 * Usage:  node tools/check-scene.cjs <id | path/to/x.scene.json> [--vo vo.json] [--shots shots.json]
 * Output: one problem per line on stdout. Exit 0 = fine, 1 = problems,
 *         2 = the check itself could not run (says nothing about the clip).
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

function loadTs() {
  const ts = require("typescript");
  for (const ext of [".ts", ".tsx"]) {
    require.extensions[ext] = (mod, file) => {
      const out = ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, esModuleInterop: true },
        fileName: file,
      });
      mod._compile(out.outputText, file);
    };
  }
  return require("../src/compositions/feature-demos/scene-kit.tsx");
}

/** Every text the clip shows, with its path. Names of shots and effects are not shown. */
const HIDDEN = new Set(["beat", "scene", "effect", "shot", "tone", "verdict"]);
function texts(v, at, out = []) {
  if (typeof v === "string") out.push([at, v]);
  else if (Array.isArray(v)) v.forEach((e, i) => texts(e, `${at}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, e] of Object.entries(v)) if (!HIDDEN.has(k)) texts(e, at ? `${at}.${k}` : k, out);
  return out;
}
// Only words that are not English words too ("for", "men", "her", "til", "barn" are left out).
const NORWEGIAN = new Set(
  ("og ikke ikkje fra eller bare etter hvis dette disse denne deres hvor hvorfor hvordan hva hvem jobb stilling kunde kunder bedrift " +
    "uke uker dager nye nytt totalt prosessen varsel gjennom mellom ferdig godkjent avvist sendt mangler lagre avbryt neste forrige " +
    "norsk vennligst takk velkommen").split(" "),
);

function language(at, full) {
  const text = full.length > 60 ? `${full.slice(0, 57)}...` : full;
  if (/[\u0400-\u04FF]/.test(full)) return `${at}: Cyrillic on screen, write it in English: "${text}"`;
  if (/[æøåÆØÅ]/.test(full)) return `${at}: Norwegian on screen, write it in English: "${text}"`;
  const word = full.toLowerCase().split(/[^a-z]+/).find((w) => NORWEGIAN.has(w));
  return word ? `${at}: the Norwegian word "${word}" on screen, write it in English: "${text}"` : null;
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i < 0 ? null : args.splice(i, 2)[1];
  };
  const voArg = opt("--vo");
  const shotsArg = opt("--shots");
  if (!args[0]) throw new Error("usage: check-scene.cjs <id>");
  const direct = args[0].endsWith(".json");
  const id = direct ? path.basename(args[0]).replace(/\.scene\.json$/, "") : args[0];
  const dir = path.join(ROOT, "src/compositions/feature-demos/shots");
  const specPath = direct ? path.resolve(args[0]) : path.join(dir, `${id}.scene.json`);
  const kit = loadTs();

  const problems = [];
  const done = () => {
    [...new Set(problems)].forEach((p) => console.log(p));
    return problems.length ? 1 : 0;
  };
  const readJson = (file, what) => {
    if (!fs.existsSync(file)) return void problems.push(`${what} is missing: ${path.relative(ROOT, file)}`);
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      problems.push(`${path.relative(ROOT, file)} is not valid JSON: ${e.message}`);
    }
  };
  const voPath = voArg ? path.resolve(voArg) : path.join(ROOT, `vo-scripts/feature-vo/vo-${id}.json`);
  if (!fs.existsSync(voPath)) throw new Error(`no voice file ${voPath}`);
  const vo = JSON.parse(fs.readFileSync(voPath, "utf8"));
  const spec = readJson(specPath, "the scene spec");
  const shotsPath = shotsArg ? path.resolve(shotsArg) : path.join(dir, `${id}.json`);
  const shots = fs.existsSync(shotsPath) ? readJson(shotsPath, "the shots file") : undefined;
  if (!spec) return done();
  if (typeof spec !== "object" || !Array.isArray(spec.beats)) {
    problems.push("the scene spec must be an object with id, product, layout, mood and beats[]");
    return done();
  }
  if (spec.id !== id) problems.push(`id: must be "${id}"`);
  if (!spec.product || !spec.product.name || !spec.product.gloss) problems.push('product: needs "name" and "gloss" (what the product does, in plain words)');
  if (spec.beats.some((b) => !b || typeof b !== "object")) {
    problems.push("beats: every entry must be an object");
    return done();
  }

  problems.push(...kit.planClip(spec, vo, shots).problems);

  // Every scene of the clip, the halves of a split included.
  const flat = spec.beats.flatMap((b) => [b, ...[b.left, b.right].filter((x) => x && typeof x === "object").map((x) => ({ ...x, beat: b.beat }))]);
  const seen = {};
  for (const s of flat.filter((x) => x.scene === "effect")) {
    if (seen[s.effect]) problems.push(`${s.beat}: effect "${s.effect}" is already used in ${seen[s.effect]}, take another one`);
    seen[s.effect] = seen[s.effect] || s.beat;
  }
  const kinds = new Set(spec.beats.map((b) => b.scene));
  const want = Math.min(3, spec.beats.length);
  if (kinds.size < want) problems.push(`beats: only ${kinds.size} different scenes (${[...kinds].join(", ")}), use at least ${want}`);
  // Text on cards is a slide show: something has to be shown, not told.
  const TOLD = ["titleTakeover", "quoteMarker", "copyCorrection", "cornerTags"];
  const shown = new Set(flat.filter((s) => s.scene === "live" || s.scene === "log" || (s.scene === "effect" && !TOLD.includes(s.effect))).map((s) => s.beat));
  if (spec.beats.length >= 4 && shown.size < 2)
    problems.push(`beats: only ${shown.size} beat(s) SHOW something, at least 2 must be a live, a log or a diagram/chart effect (hubRouting, pipelineFlow, ratioBars, timelineNodes...), the rest may be text`);
  spec.beats.forEach((b, i) => {
    const prev = spec.beats[i - 1];
    if (prev && b.scene === prev.scene && b.scene !== "effect") problems.push(`${b.beat}: same scene "${b.scene}" as the beat before, use another one`);
    if (typeof b.claim === "string" && typeof b.text === "string" && b.claim.trim().toLowerCase() === b.text.trim().toLowerCase())
      problems.push(`${b.beat}: the claim repeats the statement word for word, say something else in one of them`);
  });
  const last = spec.beats[spec.beats.length - 1];
  for (const s of flat.filter((x) => last && x.beat === last.beat && x.scene === "live")) {
    const shot = shots && (shots.shots || []).find((x) => x.name === s.shot);
    if (shot && (/\/features\/?([?#]|$)/.test(shot.url) || new RegExp(`/features/[^?#]*--${id}(?![0-9a-z])`, "i").test(shot.url)))
      problems.push(`${last.beat}: the last beat shows the feature's own page, end on the product or the result instead`);
  }
  // The recorder refuses the whole clip over a keyframe past the last frame.
  for (const shot of (shots && shots.shots) || []) {
    const past = [...(shot.scroll || []), ...(shot.mouse || [])].map((k) => k[0]).concat(shot.clicks || []).find((f) => f > shot.frames - 1);
    if (past !== undefined) problems.push(`shots/${id}.json "${shot.name}": keyframe ${past} is past the last frame ${shot.frames - 1}`);
    if (!/^[a-z0-9-]+$/.test(shot.name)) problems.push(`shots/${id}.json "${shot.name}": a shot name may hold only a-z, 0-9 and -`);
  }
  for (const [at, text] of texts({ product: spec.product, beats: Object.fromEntries(spec.beats.map((b) => [b.beat, b])) }, "")) {
    const bad = language(at.replace(/^beats\./, ""), text);
    if (bad) problems.push(bad);
  }
  return done();
}

try {
  process.exitCode = main();
} catch (e) {
  console.error("check-scene could not run:", e.message || e);
  process.exitCode = 2;
}
