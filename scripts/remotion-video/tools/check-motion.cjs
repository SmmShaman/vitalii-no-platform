#!/usr/bin/env node
/**
 * check-motion.cjs — would every <MotionInsert> of a composition get usable data?
 *
 * MotionInsert throws on frame 0 when an effect rejects its data (ratioBars with
 * a zero, funnelAbsorption with two inputs). Until 2026-12-16 that was found out
 * only by a full GitHub render. This runs the effects' own hasData() on the data
 * literals in the source, in a second, so the factory can send the clip back for
 * a fix first. Needs the project's node_modules (typescript, react, remotion).
 *
 * Second check (2026-12-24): does a persistent side panel cover the content?
 * Effects centre themselves on the frame they are given, so in a sidebar clip
 * (archetype 6) without `area` the panel cut the words of every beat: j57, b57
 * and b112 were published like that, because frame fill and the viewer's score
 * both passed. A sidebar clip must declare `const SIDEBAR = { x, y, w, h }`, and
 * every MotionInsert, LiveBackdrop, LiveWindow and LogWindow must stay clear of it.
 *
 * Usage:  node tools/check-motion.cjs <Composition.tsx>
 * Output: one problem per line on stdout. Exit 0 = fine, 1 = problems,
 *         2 = the check itself could not run (says nothing about the clip).
 * Data that is computed at render time cannot be judged here and is skipped.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function main() {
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
  const { MOTION_EFFECTS } = require("../src/components/effects/motion/index.ts");
  const catalogPath = path.resolve(__dirname, "../../video-processor/skills/digest-motion/effects.json");
  const catalog = Object.fromEntries(JSON.parse(fs.readFileSync(catalogPath, "utf8")).effects.map((e) => [e.name, e]));

  const file = process.argv[2];
  const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX);
  const scope = vm.createContext({});
  const evaluate = (node) => {
    const js = ts.transpileModule(`(${node.getText(sf)})`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
    return vm.runInContext(js, scope, { timeout: 1000 });
  };
  // Module-level constants a data literal may refer to.
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (!ts.isIdentifier(d.name) || !d.initializer) continue;
      if (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)) continue;
      try {
        scope[d.name.text] = evaluate(d.initializer);
      } catch {
        /* computed from something we do not have */
      }
    }
  }

  const problems = [];
  const source = sf.getFullText();
  const sidebarClip = (/archetype\s*#?\s*(\d)/i.exec(source.slice(0, 3000)) || [])[1] === "6" || scope.SIDEBAR !== undefined;
  const isBox = (b) => b && ["x", "y", "w", "h"].every((k) => Number.isFinite(b[k]));
  const panel = isBox(scope.SIDEBAR) ? scope.SIDEBAR : null;
  const covers = (b) =>
    panel.x < b.x + b.w && b.x < panel.x + panel.w && panel.y < b.y + b.h && b.y < panel.y + panel.h;
  if (sidebarClip && !panel) {
    problems.push(
      "archetype 6 sidebar: declare the panel as a module constant `const SIDEBAR = { x, y, w, h }` (plain numbers) and " +
        "draw the sidebar from it, so the host can check that it covers nothing",
    );
  }
  const BOX_PROP = { MotionInsert: "area", LiveBackdrop: "area", LiveWindow: "win", LogWindow: "win" };
  const checkPanel = (node, tag) => {
    const prop = BOX_PROP[tag];
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    const free = panel.x <= 0 ? `{ x: ${panel.x + panel.w}, y: 0, w: ${1280 - panel.x - panel.w}, h: 720 }` : "the free part of the frame";
    const attr = node.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === prop);
    if (!attr || !attr.initializer) {
      problems.push(`line ${line}: <${tag}> has no \`${prop}\`, so it is laid out under the sidebar and its words are cut — pass ${prop}={${free}}`);
      return;
    }
    let box;
    try {
      box = evaluate(ts.isJsxExpression(attr.initializer) ? attr.initializer.expression : attr.initializer);
    } catch {
      return; // computed at render time
    }
    if (isBox(box) && covers(box)) {
      problems.push(`line ${line}: <${tag}> ${prop}=${JSON.stringify(box)} runs under the sidebar ${JSON.stringify(panel)} — keep it inside ${free}`);
    }
  };
  const visit = (node) => {
    if (panel && (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && BOX_PROP[node.tagName.getText(sf)]) {
      checkPanel(node, node.tagName.getText(sf));
    }
    if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && node.tagName.getText(sf) === "MotionInsert") {
      const value = (name) => {
        const a = node.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText(sf) === name);
        if (!a || !a.initializer) return undefined;
        return evaluate(ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer);
      };
      let effect, data;
      try {
        effect = value("effect");
        data = value("data");
      } catch {
        effect = undefined;
      }
      const entry = effect && MOTION_EFFECTS[effect];
      if (entry && data !== undefined && !entry.hasData(data)) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const c = catalog[effect] || {};
        problems.push(
          `line ${line}: effect "${effect}" rejects its data ${JSON.stringify(data)} and the render would crash — ` +
            `it requires ${(c.requires || []).join(", ") || "other fields"}; do not use it when: ${c.avoidWhen || "-"}. ` +
            `Never invent a number or an item to satisfy it: stage another catalog effect that fits the facts and update the motion plan`,
        );
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  problems.forEach((p) => console.log(p));
  return problems.length ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.error("check-motion could not run:", e.message || e);
  process.exitCode = 2;
}
