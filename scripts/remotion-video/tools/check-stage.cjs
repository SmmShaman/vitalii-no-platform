#!/usr/bin/env node
/**
 * check-stage.cjs — is shots/<id>.stage.json an episode that can be played and followed?
 *
 * Runs the SAME planStage() as <StageClip>: the acts are simulated in time order (who is where, who holds what, what is
 * within reach), so "the check passed" means "it renders". On top: language of every shown text.
 *
 * Usage:  node tools/check-stage.cjs <id | path/to/x.stage.json> [--spec path] [--vo path]
 * Output: one problem per line on stdout, field first, then the fix. Exit 0 = fine, 1 = problems,
 *         2 = the check itself could not run (says nothing about the episode).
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
  return require("../src/compositions/feature-demos/stage-kit.tsx");
}

/** Every text the clip shows, with its path. Ids, kinds, acts and words of the narration are not shown. */
const SHOWN = new Set(["episode", "name", "gloss", "caption", "text", "label", "title", "lines", "rows", "fields", "value", "unit", "month", "number"]);
function texts(v, at, shown, out = []) {
  if (typeof v === "string") { if (shown) out.push([at, v]); }
  else if (Array.isArray(v)) v.forEach((e, i) => texts(e, `${at}[${e && e.beat ? e.beat : i}]`, shown, out));
  else if (v && typeof v === "object") for (const [k, e] of Object.entries(v)) texts(e, at ? `${at}.${k}` : k, SHOWN.has(k), out);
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
  if (word) return `${at}: the Norwegian word "${word}" on screen, write it in English: "${text}"`;
  return /\p{Extended_Pictographic}/u.test(full) ? `${at}: no emoji on screen: "${text}"` : null;
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i < 0 ? null : args.splice(i, 2)[1];
  };
  const [voArg, specArg] = [opt("--vo"), opt("--spec")];
  if (!args[0]) throw new Error("usage: check-stage.cjs <id> [--spec path] [--vo path]");
  const direct = args[0].endsWith(".json");
  const id = direct ? path.basename(args[0]).replace(/(\.stage)?\.json$/, "") : args[0];
  const specPath = path.resolve(specArg || (direct ? args[0] : path.join(ROOT, "src/compositions/feature-demos/shots", `${id}.stage.json`)));
  const voPath = voArg ? path.resolve(voArg) : path.join(ROOT, `vo-scripts/feature-vo/vo-${id}.json`);
  if (!fs.existsSync(voPath)) throw new Error(`no voice file ${voPath}`);
  const vo = JSON.parse(fs.readFileSync(voPath, "utf8"));
  if (!Array.isArray(vo.timeline) || !vo.timeline.length) throw new Error(`${voPath} has no timeline`);
  const kit = loadTs();

  const problems = [];
  const done = () => {
    [...new Set(problems)].forEach((p) => console.log(p));
    return problems.length ? 1 : 0;
  };
  if (!fs.existsSync(specPath)) { problems.push(`the stage file is missing: ${path.relative(ROOT, specPath)}`); return done(); }
  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  } catch (e) {
    problems.push(`${path.relative(ROOT, specPath)} is not valid JSON: ${e.message}`);
    return done();
  }
  if (!spec || typeof spec !== "object" || !Array.isArray(spec.beats) || !Array.isArray(spec.cast) || !Array.isArray(spec.props)) {
    problems.push("the stage file must be an object with id, episode, product, set, mood, cast[], props[] and beats[]");
    return done();
  }
  if (spec.id !== id) problems.push(`id: must be "${id}"`);
  problems.push(...kit.planStage(spec, vo).problems);
  for (const [at, text] of texts(spec, "", false)) {
    const bad = language(at, text);
    if (bad) problems.push(bad);
  }
  return done();
}

try {
  process.exitCode = main();
} catch (e) {
  console.error("check-stage could not run:", (e && e.stack) || e);
  process.exitCode = 2;
}
