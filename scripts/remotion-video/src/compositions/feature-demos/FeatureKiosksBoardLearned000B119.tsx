// FeatureKiosksBoardLearned000B119 — feature b119 — 1280x720, 1042 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row; shots/b119.json records the feature's own
// page at three scroll depths — Boytasks has no other public demo page for this feature):
// b1 15-248    "a Ukrainian-speaking kid needed roughly 1,000 Norwegian words... never vocabulary"
//              statusFocus over the feature's own page (backdrop "page").
// b2 248-460   "once a word showed up in a sentence, its Ukrainian meaning disappeared"
//              copyCorrection, drawn only (metaphor/old-behaviour beat, STEP 0c, no recording).
// b3 460-683   "a weekly deck built in React cycles ~1,000 words through word, sentence, question"
//              pipelineFlow over the page scrolled to the deck description (backdrop "deck").
// b4 683-900   "every stage now carries the Ukrainian translation alongside the Norwegian"
//              handoffExplain over the page scrolled further (backdrop "translation").
// b5 900-1042  "he's now building toward 1,000 Norwegian words"
//              no catalog effect — a drawn result card + a LogWindow (no runtime log kept on
//              the VPS for this product, so the lines are built from the feature's own parts)
//              carry the outcome; never the feature's own page or the hub (gate 2); holds to END.
//
// Persistent element (archetype 6): a fixed 320px left column that carries the product
// plate and the running one-line claim for whichever beat is on screen; the big stage on
// the right is the full-bleed effect + recording underneath it.
//
// The three commits handed down tonight (efbbad0, 6bb8b0e, 8d36a5a) all touch this feature,
// but no commit is shown as a recording — GitHub was not a verified URL tonight, only the
// feature's own page and the hub were. b3/b4 draw the mechanism instead, naming the real
// files from the commits (lang_run.py, LangBoard.tsx) only inside the pipeline/handoff text.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/b119.json";

const B1 = 15;
const B2 = 248;
const B3 = 460;
const B4 = 683;
const B5 = 900;
const END = 1042;

/** Lighter violet tuned for readability on the dark plate (violet's own accent is too dark). */
const ACCENT = "#B18CFF";
const STAGE = "#140B1F";

const COL_W = 320;

type Claim = { from: number; to: number; step: string; text: string; sub: string };

const CLAIMS: Claim[] = [
  { from: B1, to: B2, step: "1 / 5", text: "The problem", sub: "Only math drilled, never vocabulary" },
  { from: B2, to: B3, step: "2 / 5", text: "Why it failed", sub: "Sentence stage dropped the Ukrainian meaning" },
  { from: B3, to: B4, step: "3 / 5", text: "The fix", sub: "A weekly deck cycles ~1,000 words" },
  { from: B4, to: B5, step: "4 / 5", text: "How it works", sub: "Ukrainian now shown at every stage" },
  { from: B5, to: END, step: "5 / 5", text: "The result", sub: "Building toward 1,000 Norwegian words" },
];

/** Re-maps a 1280×720 effect render into the region right of the fixed Sidebar (COL_W..1280). */
const RightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const k = (1280 - COL_W) / 1280;
  const dy = (720 - 720 * k) / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `translate(${COL_W}px, ${dy}px) scale(${k})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  );
};

/** The archetype element: a fixed left column, the only thing that survives every beat. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const active = CLAIMS.find((c) => frame >= c.from && frame < c.to) ?? CLAIMS[CLAIMS.length - 1];

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: COL_W,
        height: 720,
        background: P.card,
        borderRight: `2px solid ${P.border}`,
        fontFamily,
        boxShadow: "6px 0 0 rgba(0,0,0,0.25)",
      }}
    >
      <Arrive at={B1 + 2} kind="wipe" box={{ x: 0, y: 0, w: COL_W, h: 128 }} dur={0.4}>
        <div style={{ position: "absolute", left: 28, top: 36, width: COL_W - 56 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: P.accent }}>📚 BOYTASKS</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 8, lineHeight: 1.35 }}>
            Screen time gated by finishing school &amp; chore tasks first
          </div>
        </div>
      </Arrive>

      <div style={{ position: "absolute", left: 28, top: 170, width: COL_W - 56, height: 180 }}>
        {CLAIMS.map((c) => {
          const on = cut(frame, c.from, c.to) === 1;
          if (!on) return null;
          return (
            <Arrive key={c.step} at={c.from + 4} kind="wipe" box={{ x: 28, y: 170, w: COL_W - 56, h: 180 }} dur={0.4}>
              <div
                style={{
                  display: "inline-block",
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: 1.6,
                  color: P.accent,
                  background: P.accentBg,
                  border: `1.5px solid ${P.accentEdge}`,
                  borderRadius: 20,
                  padding: "4px 12px",
                }}
              >
                STEP {c.step}
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, marginTop: 14, lineHeight: 1.2 }}>{c.text}</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: P.muted, marginTop: 10, lineHeight: 1.4 }}>{c.sub}</div>
            </Arrive>
          );
        })}
      </div>
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this product. */
const RESULT_LOG: LogLine[] = [
  { t: "01", text: "lang_run.py: builds the weekly deck", tone: "muted" },
  { t: "02", text: "word stage: pronunciation + meaning", tone: "accent" },
  { t: "03", text: "sentence stage: Ukrainian now shown", tone: "accent" },
  { t: "04", text: "question stage: Ukrainian now shown", tone: "accent" },
  { t: "05", text: "deck size: ~1,000 words", tone: "success" },
  { t: "06", text: "target: B2 Norwegian vocabulary", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <RightStage>
        <MotionInsert
          effect="statusFocus"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          base={STAGE}
          data={{
            title: "Board zone, before",
            claims: [
              { text: "Kiosk drills math?", verdict: "yes" },
              { text: "Kiosk drills vocabulary?", verdict: "no" },
            ],
          }}
        />
      </RightStage>

      {/* b2 — pure analogy, drawn only (metaphor beats stay drawn, STEP 0c) */}
      <RightStage>
        <MotionInsert
          effect="copyCorrection"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          base={STAGE}
          data={{
            wrong: "Word stage shows the Ukrainian meaning",
            right: "Sentence stage — the Ukrainian meaning is gone",
            label: "Old behaviour",
          }}
        />
      </RightStage>

      {/* b3 — the fix: a weekly deck cycles the words through three stages */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="deck" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />
      )}
      {cut(frame, B3, B4) === 1 && (
        <div
          style={{
            position: "absolute",
            left: COL_W,
            top: 0,
            width: 1280 - COL_W,
            height: 48,
            display: "flex",
            alignItems: "center",
            padding: "0 36px",
            background: "rgba(0,0,0,0.5)",
            borderBottom: `2px solid ${ACCENT}`,
            zIndex: 1,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
            Live on the feature's own page — the deck description behind this demo
          </div>
        </div>
      )}
      <RightStage>
        <MotionInsert
          effect="pipelineFlow"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          plate={0.55}
          data={{
            steps: ["Word stage", "Sentence stage", "Question stage"],
            result: "Roughly 1,000 words, weekly",
            system: "React kiosk deck",
          }}
        />
      </RightStage>

      {/* b4 — every stage now carries the Ukrainian translation alongside the Norwegian */}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="translation" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <RightStage>
        <MotionInsert
          effect="handoffExplain"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.55}
          data={{
            from: "Translation only at word stage",
            to: "Translation on every stage",
            points: ["Sentence rows show it too", "Question rows show it too"],
          }}
        />
      </RightStage>

      {/* b5 — the result: drawn only (no catalog effect — statusFocus already used in b1),
          never the feature page or the hub (gate 2); holds to END */}
      {frame >= B5 && (
        <RightStage>
          <Arrive at={B5 + 6} kind="rise" box={{ x: 120, y: 160, w: 1040, h: 300 }} dur={0.5}>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 160,
                width: 1040,
                padding: "40px 48px",
                background: "rgba(177,140,255,0.10)",
                border: `2px solid ${ACCENT}`,
                borderRadius: 20,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1.6, color: ACCENT }}>
                BUILDING THE DECK
              </div>
              <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#8C8C94" }}>
                  ✗ Still missing translations
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#EDEDED" }}>
                  ✓ ~1,000 Norwegian words under way
                </div>
              </div>
            </div>
          </Arrive>
        </RightStage>
      )}
      {frame >= B5 && (
        <LogWindow
          lines={RESULT_LOG}
          title="lang-board"
          from={B5 + 10}
          every={22}
          opacity={1}
          win={{ x: COL_W + 56, y: 420, w: 560, h: 280 }}
          fontSize={20}
        />
      )}

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureKiosksBoardLearned000B119: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
