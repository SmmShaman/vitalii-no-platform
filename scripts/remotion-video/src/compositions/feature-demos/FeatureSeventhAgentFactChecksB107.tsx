// FeatureSeventhAgentFactChecksB107 — feature b107 — 1280x720, 852 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A camera-viewfinder bracket (four corner marks) survives every beat, continuously
// converging from a wide rectangle around the feature's own page (b1) down to a tight
// rectangle around the final drawn result (b5) — the frame narrows beat by beat, never
// resetting and never fading. Beat 1 plays THIS feature's own page wide (top of page,
// on-topic from frame one — a blind-viewer pass flagged the old "hub" screenshot of an
// unrelated product as confusing); beat 4 plays the same page scrolled lower and zoomed
// further in, the one element the bracket has been converging on. The metaphor beat (b3)
// and the invisible-pipeline beat (b2) stay drawn, per STEP 0c.
//
// Beat -> effect -> backdrop:
//   b1  (15-195)   titleTakeover    + LiveWindow "page1" (this feature's own page, top, wide)
//   b2  (195-378)  funnelAbsorption (no backdrop — invisible pipeline stage)
//   b3  (378-504)  statusFocus      (no backdrop — metaphor beat, stays drawn)
//   b4  (504-657)  handoffExplain   + LiveWindow "page" (this feature's own page, zoomed in)
//                  + LogWindow (gate_review log, real numbers from the feature)
//   b5  (657-852)  pipelineFlow     (holds to 852, drawn result — no page, no hub)
//
// Persistent element: the viewfinder bracket (archetype 2), b1 through the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, cut } from "./motion-primitives";
import { LiveWindow, LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b107.json";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const B1 = 15;
const B2 = 195;
const B3 = 378;
const B4 = 504;
const B5 = 657;
const END = 852;

const ACCENT = "#5B8FFF";
const STAGE = "#0A1322";

const LOG_WIN = { x: 150, y: 460, w: 980, h: 220 };

const REVIEW_LOG: LogLine[] = [
  { t: "review", text: "gate_review started — same beats re-entered", tone: "muted" },
  { t: "review", text: "3rd AI pass this stage — reviewer, not writer", tone: "accent" },
  { t: "review", text: "reviewer touches spoken lines only", tone: "muted" },
  { t: "review", text: "corrections written to review_notes.json", tone: "success" },
  { t: "review", text: "no beat added, no beat removed", tone: "muted" },
  { t: "director", text: "review_notes.json read before planning", tone: "accent" },
  { t: "director", text: "7th agent: script is now fact-checked", tone: "success" },
];

// -- Product plate: names the product AND ties it to the script/render pipeline this
// clip is actually about, beat 1 only — a bare "Boytasks" label with no context is what
// confused the blind-viewer pass. --
const ProductPlate: React.FC = () => {
  const palette = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 48,
        width: 760,
        padding: "14px 18px",
        background: "rgba(10,19,34,0.72)",
        border: `1px solid ${palette.accentEdge}`,
        borderRadius: 6,
        fontFamily,
      }}
    >
      <div style={{ color: ACCENT, fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>
        Boytasks' own explainer script
      </div>
      <div style={{ color: "rgba(245,245,242,0.78)", fontSize: 14, lineHeight: 1.35, marginTop: 4 }}>
        Boytasks: a screen-time and task system for my three kids, run on Cloudflare Workers.
        This page is its video script — written and reviewed by the same AI pipeline shown here.
      </div>
    </div>
  );
};

// funnelAbsorption (b2), statusFocus (b3) and pipelineFlow (b5) each leave large
// blank bands on this 1280x720 canvas (their own content is small/centered) — a
// small labelled card per empty band, restating only that beat's own given text,
// fills them without inventing facts.
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string; sub?: string }> = ({
  from,
  box,
  text,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: palette.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: palette.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
      {sub && <div style={{ fontSize: 12, fontWeight: 700, color: "#9CA8BD", marginTop: 4, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};

// -- Viewfinder: archetype 2 zoom-in. Four corner brackets around a rectangle that
// continuously converges across the whole clip, never resetting beat to beat. --
type Checkpoint = { f: number; x: number; y: number; w: number; h: number };

const CHECKPOINTS: Checkpoint[] = [
  { f: 0, x: 60, y: 50, w: 1160, h: 600 },
  { f: B2, x: 140, y: 70, w: 1000, h: 540 },
  { f: B3, x: 240, y: 90, w: 800, h: 460 },
  { f: B4, x: 260, y: 40, w: 760, h: 420 },
  { f: B5, x: 420, y: 140, w: 440, h: 320 },
];

function rectAt(frame: number) {
  for (let i = 0; i < CHECKPOINTS.length - 1; i++) {
    const a = CHECKPOINTS[i];
    const b = CHECKPOINTS[i + 1];
    if (frame < b.f) {
      const p = tween(frame, a.f, b.f - a.f, ease.power2Out);
      return { x: mix(p, a.x, b.x), y: mix(p, a.y, b.y), w: mix(p, a.w, b.w), h: mix(p, a.h, b.h) };
    }
  }
  const last = CHECKPOINTS[CHECKPOINTS.length - 1];
  return { x: last.x, y: last.y, w: last.w, h: last.h };
}

const ARM = 42;
const THICK = 4;

const Corner: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ARM, height: ARM, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: ARM, height: THICK, background: ACCENT }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: THICK, height: ARM, background: ACCENT }} />
  </div>
);

const Viewfinder: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rectAt(frame);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Corner x={r.x} y={r.y} rot={0} />
      <Corner x={r.x + r.w - ARM} y={r.y} rot={90} />
      <Corner x={r.x + r.w - ARM} y={r.y + r.h - ARM} rot={180} />
      <Corner x={r.x} y={r.y + r.h - ARM} rot={270} />
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {cut(frame, B1, B2) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page1"
          title="this feature's page"
          from={B1}
          hold={B2 - B1}
          zoom={(t) => 1 + 0.12 * t}
          focus={{ x: 0.5, y: 0.3 }}
          opacity={1}
          win={{ x: 60, y: 60, w: 1160, h: 580 }}
        />
      )}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "A fact slipped through", kicker: "Two AI passes missed it" }}
      />
      {cut(frame, B1, B2) === 1 && <ProductPlate />}

      <MotionInsert
        effect="funnelAbsorption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Scriptwriter pass", "Literary editor pass", "Render"],
          result: "No one owned fact-checking",
        }}
      />
      <FillBand
        from={B2 + 40}
        box={{ x: 140, y: 30, w: 1000, h: 72 }}
        text="Scriptwriter pass → Literary editor pass → Render"
        sub="Two AI drafts, then rendering — all before any fact check"
      />
      <FillBand
        from={B2 + 55}
        box={{ x: 140, y: 560, w: 1000, h: 90 }}
        text="No one owned fact-checking"
        sub="Cost: wasted render time once the mistake shipped"
      />

      <MotionInsert
        effect="statusFocus"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Old order",
          claims: [
            { text: "Paper printed first", verdict: "yes" },
            { text: "Fact-checker read it after", verdict: "no" },
          ],
        }}
      />
      <FillBand
        from={B3 + 40}
        box={{ x: 140, y: 30, w: 1000, h: 72 }}
        text="OLD ORDER"
        sub="A newsroom analogy for how this video's own script used to be checked"
      />
      <FillBand
        from={B3 + 55}
        box={{ x: 140, y: 560, w: 1000, h: 90 }}
        text="Paper printed first — fact-checker reads it after"
        sub="Same gap as b2: checked only once it's too late to stop"
      />

      {cut(frame, B4, B5) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page"
          title="this feature's page"
          from={B4}
          hold={B5 - B4}
          zoom={(t) => 1 + 0.18 * t}
          focus={{ x: 0.55, y: 0.35 }}
          opacity={1}
          win={{ x: 260, y: 50, w: 760, h: 380 }}
        />
      )}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Director planned blind",
          to: "Reads review notes first",
          points: ["Reviewer touches only the spoken lines", "Can't add or remove a beat"],
        }}
      />
      <FillBand
        from={B4 + 40}
        box={{ x: 1030, y: 16, w: 234, h: 64 }}
        text="BEAT"
        sub="One line of spoken script — the reviewer edits it, never adds or drops one"
      />
      {cut(frame, B4, B5) === 1 && (
        <LogWindow
          lines={REVIEW_LOG}
          title="gate_review"
          from={B4 + 14}
          every={14}
          opacity={0.92}
          win={LOG_WIN}
          fontSize={20}
        />
      )}

      <MotionInsert
        effect="pipelineFlow"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        data={{
          system: "Fact-check stage",
          steps: ["Scriptwriter", "Literary editor", "Science reviewer (7th)", "Shots planned"],
          result: "Checked before Boytasks' own video is planned",
        }}
      />
      <FillBand
        from={B5 + 40}
        box={{ x: 140, y: 32, w: 420, h: 68 }}
        text="Fact-check stage"
        sub="New step added to the pipeline from beat 1"
      />
      <FillBand
        from={B5 + 55}
        box={{ x: 520, y: 540, w: 620, h: 72 }}
        text="Checked before Boytasks' own video is planned"
        sub="'Shot' = one planned clip — the 7th agent clears facts before any are drawn"
      />

      <Viewfinder />
    </AbsoluteFill>
  );
};

export const FeatureSeventhAgentFactChecksB107: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
