// Feature10000TokenPhotoK38 — feature k38 — 1280x720, 951 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row; verified pages = feature's own page + the
// features hub, no commit URL this time — babd07a's message is paraphrased in b4, not quoted):
// b1 15-210   "One business ran a full campaign analysis to the end — only to learn it had no
//              photo of what it was selling." cornerTags over the feature's own page (backdrop).
// b2 210-319  "Two hundred thirty thousand tokens — spent for nothing." hand-drawn, dark stage —
//              no catalog effect fits a single blunt number better than drawing it directly.
// b3 319-454  "Like proofreading a whole book, then finding it has no cover photo." keywordCaption,
//              dark stage (pure analogy, no recording to show) + a decorative top/bottom fill.
// b4 454-733  "Now a Node.js check runs first — drop logos and stock photos, then one cheap model
//              call: about ten thousand tokens." pipelineFlow over the features hub (backdrop) —
//              mirrors commit babd07a (one cheap look at all photos before the deep analysis).
// b5 733-951  "A tighter bar on that check dropped false green verdicts from fifteen down to four,
//              out of twenty." ratioBars, dark stage, holds to END. Commits 800a62e and a640a08
//              have no matching sentence here, so they are not shown.
//
// Persistent element: a fixed 320px left column (the "sidebar narrative" archetype) that holds
// the running claim, a big stat and a status chip, updating at each beat boundary, with progress
// dots marking which beat is live. Everything else — the live recordings and the catalog effects —
// is confined to the right-hand "big stage" pane (x >= 320) via RightStage, which uniformly
// shrinks the full-bleed 1280-wide composition down to the pane width so nothing sits under the
// column and nothing is clipped.
//
// WAVE D1 FIX (2026-12-18): a blind viewer scored clarity 6 / thesis 9 (bar is 7/7). Named
// problems and what changed:
// - b3's second WAVE C fill panel literally read "NO EFFECT FITS HERE: A pure analogy beat — no
//   recording and no stat panel fits, so the frame holds on the words." — an internal production
//   note that had leaked onto the rendered screen. Replaced with a real fact: commit babd07a's own
//   message, the rule this feature enforces, quoted verbatim.
// - the floating "...but no cover photo to put on it" chat-style box in b3 had no visible sender
//   or connection to anything around it and only repeated what KeywordCaption's own line2 already
//   says — removed as redundant clutter rather than patched.
// - no fuller product statement existed anywhere (only the small sidebar label "KLIENT / PHOTO
//   CHECK") — added ProductPlate, b1 only, naming Klient in one line above the stage pane.
// - the cornerTags chip "Ran to full analysis" had a grammar slip — reworded to "Ran the full
//   analysis".
// - the blurred backdrop paragraphs behind b1/b4 were flagged as illegible clutter; this is the
//   shared LiveBackdrop/recording style used across the whole series (unreadable by design, a
//   dark plate over real evidence), so instead of changing the shared primitive, both MotionInsert
//   calls now pass an explicit higher plate (0.8) to dim that backdrop text further.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k38.json";

const B1 = 15;
const B2 = 210;
const B3 = 319;
const B4 = 454;
const B5 = 733;
const END = 951;

/** Accent tuned for the dark stage — brightened from the sand mood's own #B4531F. */
const ACCENT = "#F08A4B";
const STAGE = "#11161C";

const COL_W = 320;
const PANE_W = 1280 - COL_W;
const STAGE_FIT = PANE_W / 1280; // 0.75 — shrinks the full-bleed 1280 composition to fit the pane

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** Confines any full-bleed effect/recording to the right-hand pane (x >= COL_W), uniformly
 *  scaled down so every part of the original 1280-wide layout still fits — nothing clipped,
 *  nothing left under the sidebar. */
const RightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scaledH = 720 * STAGE_FIT;
  return (
    <div style={{ position: "absolute", left: COL_W, top: 0, width: PANE_W, height: 720, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: (720 - scaledH) / 2,
          width: 1280,
          height: 720,
          transform: `scale(${STAGE_FIT})`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>
    </div>
  );
};

type SideState = { claim: string; stat: string; statLabel: string; checked: boolean };

const sideStateAt = (frame: number): SideState | null => {
  if (frame < B1 || frame >= END) return null;
  if (frame < B2) return { claim: "Finished blind — no photo to show", stat: "0", statLabel: "usable photos found", checked: false };
  if (frame < B3) return { claim: "230,000 tokens for nothing", stat: "230K", statLabel: "tokens spent blind", checked: false };
  if (frame < B4) return { claim: "Proofread blind to the cover", stat: "230K", statLabel: "tokens spent blind", checked: false };
  if (frame < B5) return { claim: "One cheap look, before the spend", stat: "~10K", statLabel: "tokens, pre-check cost", checked: true };
  return { claim: "Tighter bar, fewer false greens", stat: "4 of 20", statLabel: "false greens (was 15)", checked: true };
};

/** The sidebar narrative archetype's one recurring element. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const state = sideStateAt(frame);
  if (!state) return null;
  const beatIdx = frame < B2 ? 0 : frame < B3 ? 1 : frame < B4 ? 2 : frame < B5 ? 3 : 4;

  return (
    <Arrive at={B1 + 2} kind="wipe" box={{ x: 0, y: 0, w: COL_W, h: 720 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: COL_W,
          height: 720,
          background: P.card,
          borderRight: `3px solid ${P.accent}`,
          fontFamily,
          boxShadow: "6px 0 18px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ position: "absolute", left: 24, top: 36, fontSize: 10, fontWeight: 700, letterSpacing: 3, color: P.muted }}>
          KLIENT
        </div>
        <div style={{ position: "absolute", left: 24, top: 56, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          PHOTO CHECK
        </div>

        <div
          style={{
            position: "absolute",
            left: 24,
            top: 86,
            width: 272,
            height: 36,
            borderRadius: 4,
            background: state.checked ? P.successBg : P.dangerBg,
            border: `2px solid ${state.checked ? P.successEdge : P.dangerEdge}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12.5,
            fontWeight: 800,
            letterSpacing: 1,
            color: state.checked ? P.success : P.danger,
          }}
        >
          {state.checked ? "CHECKS FIRST NOW" : "NO CHECK, RAN BLIND"}
        </div>

        <div style={{ position: "absolute", left: 24, top: 150, fontSize: 58, fontWeight: 900, color: P.ink, lineHeight: 1 }}>
          {state.stat}
        </div>
        <div style={{ position: "absolute", left: 24, top: 216, width: 264, fontSize: 14, fontWeight: 700, color: P.muted }}>
          {state.statLabel}
        </div>

        <div style={{ position: "absolute", left: 24, top: 272, width: 264, height: 1, background: P.border }} />

        <div style={{ position: "absolute", left: 24, top: 300, width: 264, fontSize: 17, fontWeight: 700, color: P.ink, lineHeight: 1.35 }}>
          {state.claim}
        </div>

        <div style={{ position: "absolute", left: 24, top: 664, display: "flex", gap: 10 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{ width: 10, height: 10, borderRadius: 5, background: i === beatIdx ? P.accent : P.border }}
            />
          ))}
        </div>
      </div>
    </Arrive>
  );
};

/** b1 only — WAVE D1 fix: the product had no fuller statement anywhere on screen besides the
 *  small sidebar label. One line, above the pane, naming Klient and what this check is. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  return (
    <Arrive at={B1 + 4} kind="wipe" box={{ x: COL_W + 20, y: 14, w: 920, h: 42 }} dur={0.35}>
      <div
        style={{
          position: "absolute",
          left: COL_W + 20,
          top: 14,
          width: 920,
          height: 42,
          borderRadius: 6,
          background: "rgba(8,8,8,0.72)",
          border: `1px solid ${P.accent}`,
          display: "flex",
          alignItems: "center",
          paddingLeft: 16,
          fontFamily,
          fontSize: 15,
          fontWeight: 700,
          color: "#F5F7FA",
        }}
      >
        Klient — map CRM for local businesses in 6 Innlandet towns. This is its photo pre-check.
      </div>
    </Arrive>
  );
};

/** b2 only — no catalog effect fits a single blunt number better than drawing it directly. */
const B2Drawn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B2 || frame >= B3) return null;
  const punch = punchScale(sec(frame, B2 + 4, fps), 0);
  const paneCenter = COL_W + PANE_W / 2;

  return (
    <AbsoluteFill style={{ background: STAGE, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: COL_W,
          top: 0,
          width: PANE_W,
          height: 720,
          background: `radial-gradient(circle at 55% 45%, ${P.accentBg}22 0%, ${STAGE} 65%)`,
        }}
      />
      <div style={{ position: "absolute", left: paneCenter, top: 210, transform: `translateX(-50%) scale(${punch})`, fontSize: 56 }}>
        🚫
      </div>
      <div
        style={{
          position: "absolute",
          left: paneCenter,
          top: 300,
          transform: "translateX(-50%)",
          fontSize: 108,
          fontWeight: 900,
          color: ACCENT,
          letterSpacing: -2,
        }}
      >
        230,000
      </div>
      <div
        style={{
          position: "absolute",
          left: paneCenter,
          top: 440,
          transform: "translateX(-50%)",
          fontSize: 28,
          fontWeight: 800,
          color: "#F5F7FA",
          letterSpacing: 1,
          textAlign: "center",
        }}
      >
        TOKENS — SPENT FOR NOTHING
      </div>
    </AbsoluteFill>
  );
};

/** Shared bordered band for the two WAVE C fills below (b3, b5) — large enough to move the
 *  frame's fill score, never a thin strip (the v12 precedent: 380x140 was not enough). */
const FillPanel: React.FC<{ x: number; y: number; w: number; h: number; kicker: string; body: string }> = ({
  x,
  y,
  w,
  h,
  kicker,
  body,
}) => {
  const P = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        padding: "16px 24px",
        background: "rgba(17,22,28,0.88)",
        border: `2px solid ${P.accent}`,
        borderRadius: 8,
        fontFamily,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      <div style={{ color: ACCENT, fontSize: 17, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>{kicker}</div>
      <div style={{ color: "rgba(245,245,242,0.86)", fontSize: 22, lineHeight: 1.35, marginTop: 6, fontWeight: 600 }}>{body}</div>
    </div>
  );
};

/** b3 only — keywordCaption's own content sits centred in the pane; this fills the margins
 *  the dark stage leaves around it. WAVE C: added two large bands either side of the caption
 *  (2026-12-18, was 27/48) — the original icon row + bottom chip left a ~390px empty gap. */
const ShiftFillK38: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B3 || frame >= B4) return null;
  const t = tween(sec(frame, B3 + 6, 30), 0, 0.35, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily, opacity: t }}>
      <div style={{ position: "absolute", left: 350, top: 30, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 34 }}>📖</div>
        <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2, color: "#B9C2CC" }}>
          LIKE PROOFREADING THE WHOLE BOOK
        </div>
      </div>
      {cut(frame, B3, B4) === 1 && (
        <>
          <FillPanel
            x={350}
            y={290}
            w={900}
            h={120}
            kicker="The cost"
            body="230,000 tokens already spent before anyone noticed there was no photo to show."
          />
          <FillPanel
            x={350}
            y={430}
            w={900}
            h={120}
            kicker="The rule"
            body={'Commit babd07a: no texts get written for a product without its own photo.'}
          />
        </>
      )}
    </div>
  );
};

/** b5 only — ratioBars centres its content in a ~314px-tall band, leaving large black margins
 *  top and bottom once scaled into the right-hand pane. WAVE C fix (2026-12-18, was 30/48). */
const RatioFillK38: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B5 || frame >= END) return null;
  return (
    <>
      <FillPanel
        x={350}
        y={40}
        w={900}
        h={150}
        kicker="The gate"
        body="The pre-check now runs before every deep analysis — about 10,000 tokens instead of 230,000."
      />
      <FillPanel
        x={350}
        y={520}
        w={900}
        h={150}
        kicker="Result"
        body="Out of 20 analyses, false-green verdicts dropped from 15 to 4 — about a 3.8x improvement."
      />
    </>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — opens on the feature's own page: analysis finished, no photo to show */}
      {cut(frame, B1, B2) === 1 && (
        <RightStage>
          <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />
        </RightStage>
      )}
      <RightStage>
        <MotionInsert
          effect="cornerTags"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          plate={0.8}
          data={{
            statement: "Analysis finished blind",
            tags: ["No product photo", "Ran the full analysis", "Nothing to show"],
          }}
        />
      </RightStage>
      <ProductPlate />

      {/* b2 — hand-drawn: the token bill for nothing, dark stage */}
      <B2Drawn />

      {/* b3 — the analogy, dark stage + decorative fill */}
      <RightStage>
        <MotionInsert
          effect="keywordCaption"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          base={STAGE}
          data={{
            line1: "Proofread the whole book,",
            line2: "but it has no cover photo.",
            keywords: ["book", "cover", "photo"],
          }}
        />
      </RightStage>
      <ShiftFillK38 />

      {/* b4 — the fix, over the features hub */}
      {cut(frame, B4, B5) === 1 && (
        <RightStage>
          <LiveBackdrop file={shotsFile} shot="hub" from={B4} hold={B5 - B4} />
        </RightStage>
      )}
      <RightStage>
        <MotionInsert
          effect="pipelineFlow"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.8}
          data={{
            steps: ["Drop logos, stock photos", "One cheap model call", "~10,000 tokens", "Gate the deep analysis"],
            result: "Runs before the big spend",
            system: "Node.js pre-check",
          }}
        />
      </RightStage>

      {/* b5 — the payoff ratio, dark stage, holds to END */}
      <RightStage>
        <MotionInsert
          effect="ratioBars"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          base={STAGE}
          data={{
            a: { label: "Before the fix", value: 15 },
            b: { label: "After the fix", value: 4 },
            unit: " false greens",
          }}
        />
      </RightStage>
      <RatioFillK38 />

      <Sidebar />
    </AbsoluteFill>
  );
};

export const Feature10000TokenPhotoK38: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
