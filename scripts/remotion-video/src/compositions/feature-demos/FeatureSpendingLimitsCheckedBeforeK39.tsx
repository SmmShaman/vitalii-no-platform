// FeatureSpendingLimitsCheckedBeforeK39 — feature k39 — 1280x720, 1033 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row; verified pages = feature's own page + the
// features hub, no commit URL this time):
// b1 15-209   "Pause a long analysis, and everything already paid for was gone — the next run
//              started at zero." costLedger over the feature's own page (backdrop) — of the
//              week's 4.67M tokens, splits what 12 finished runs used vs. what 14 runs that
//              paused/failed with nothing used. Bottom-band badge names the product (KLIENT)
//              and starts "0 of 6 limits enforced".
// b2 209-421  "Nothing capped a single call or business — one bad week alone burned 4.67
//              million tokens." targetOverrun, dark stage — that week's spend against the new
//              400,000-token/7-day cap, massively over (no cap existed then). Badge unchanged.
// b3 421-566  "Like a parking meter with no cap — and no way to pick up where you left off."
//              keywordCaption, dark stage (pure analogy, no recording to show).
// b4 566-806  "Now every call checks its budget first, and a paused run resumes from a saved
//              SQLite snapshot, not from scratch." pipelineFlow over the features hub (backdrop).
//              Badge flips 0/6 -> 6/6 the moment the chain completes.
// b5 806-1033 "Trimming duplicate pages alone cut input 29%, and photo tokens 58%." pure drawn
//              hero-number reveal — no effect, no backdrop — "58%" at fontSize 240 owns the
//              frame (gate 1), the 29% text-cut and resume facts land as chips, holds to END at
//              full brightness. The last beat is the result, never the page or hub (gate 2).
//
// Persistent element: the hero-number badge (archetype 7), small in the bottom band
// (y >= 600) for b1-b4 so it never competes with an effect; it steps aside for the
// full-frame hero-number finale in b5.
//
// WAVE D1 FIX (2026-12-18): a blind viewer scored clarity 6 / thesis 8 (bar is 7/7).
// Named problems and what changed:
// - b3's "like a parking meter..." caption (already correct text, verified against source)
//   read as a garbled "barking meter" because ShiftFill's "THE FIX" card (top:462) physically
//   overlapped KeywordCaption's own rendered text band (computed y≈370-480 for this line
//   length) -> moved "THE FIX" card to top:500 and the checkmark row to top:590, both now
//   clear of the caption.
// - b4's backdrop was shot="hub" (a real recording of vitalii.no/features, the whole site
//   index, showing a grid of every OTHER feature's thumbnail) -> replaced with a new
//   shot="page2" in shots/k39.json: a second recording of this feature's OWN page, scrolled
//   further down (550->1100) than b1's "page" (0->550), so it is still real product, just
//   never another feature's thumbnails. The feature's own page has no related-features grid
//   anywhere on it (checked the live page component) — "hub" was the only real source of the
//   unrelated-thumbnail complaint.
// - no product name/company was ever shown -> added ProductPlate (b1 only), naming Klient in
//   one line.
// - "SQLite snapshot" and "6 of 6 limits enforced" were unexplained jargon -> added
//   SqliteGloss (b4 only) defining the snapshot in one line; Badge's subtext reworded so the
//   "6" ties directly to the three scopes already named instead of sitting unexplained.
// - the rapid token-total sequence (2.23M / 2.44M / an in-between counting value / 4.67M) is
//   the counting-animation of the shared CostLedger/TargetOverrun effects (reused by many
//   other clips) — left as-is; changing their tween speed is out of scope for a single
//   feature's fix and was not attempted.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k39.json";

const B1 = 15;
const B2 = 209;
const B3 = 421;
const B4 = 566;
const B5 = 806;
const END = 1033;

/** Accent tuned for the dark stage — brightened from the dawn mood's own #2563EB. */
const ACCENT = "#5B8DEF";
const STAGE = "#11161C";

// Badge geometry (1280x720, bottom band y >= 600 the effects keep clear).
const LT = { x: 40, y: 600, w: 1200, h: 104 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B5) return null;

  const flipped = frame >= B4 + 30;
  const tone = flipped ? P.success : P.danger;
  const bg = flipped ? P.successBg : P.dangerBg;
  const edge = flipped ? P.successEdge : P.dangerEdge;
  const count = flipped ? 6 : 0;
  const showBrand = frame < B3;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={LT} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: LT.x,
            top: LT.y,
            width: LT.w,
            height: LT.h,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: LT.x + 22,
            top: LT.y + 8,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 3,
            color: P.muted,
            opacity: showBrand ? 1 : 0,
          }}
        >
          KLIENT
        </div>
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 20, fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>
          BUDGET CHECK
        </div>
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 38, display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: 32, fontWeight: 800, color: tone, fontVariantNumeric: "tabular-nums" }}>{count}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: P.ink }}>of 6 limits enforced</span>
        </div>
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 80, fontSize: 10.5, fontWeight: 600, color: P.muted, maxWidth: 440 }}>
          Per call · Per business · per week → 6 checks
        </div>
        <div
          style={{
            position: "absolute",
            left: LT.x + LT.w - 160,
            top: LT.y + 22,
            width: 130,
            height: 60,
            borderRadius: 4,
            background: bg,
            border: `2px solid ${edge}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 800,
            color: tone,
            textAlign: "center",
          }}
        >
          {flipped ? "ALL CAPPED" : "NO CAP"}
        </div>
      </Arrive>
    </div>
  );
};

/** b3 only — keywordCaption's own content sits centred; this fills the empty top/bottom
 *  margins the dark stage leaves around it. WAVE C FIX (2026-12-18): the icon row + chip
 *  bar alone still measured 22/48 — the large gap above and below the centred caption
 *  stayed empty. Added two more bands, clear of the centred text. */
const ShiftFill: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = tween(sec(frame, B3 + 6, 30), 0, 0.35, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily, opacity: t }}>
      <div style={{ position: "absolute", left: 60, top: 40, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 38 }}>💰</div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2, color: P.accent }}>THE SHIFT</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: P.muted, marginTop: 4, maxWidth: 820 }}>
            A pause used to erase everything already paid for — now nothing is lost
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 140,
          width: 1140,
          height: 76,
          borderRadius: 6,
          background: P.card,
          border: `2px solid ${P.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 28px",
          boxSizing: "border-box",
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.danger }}>THE PROBLEM</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.ink, marginTop: 4 }}>
            No cap on any single call or business — a bad week could spend without limit
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 500,
          width: 1140,
          height: 76,
          borderRadius: 6,
          background: P.card,
          border: `2px solid ${P.accent}`,
          display: "flex",
          alignItems: "center",
          padding: "0 28px",
          boxSizing: "border-box",
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>THE FIX</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.ink, marginTop: 4 }}>
            Every call checks its budget first, and a paused run resumes from a snapshot
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 590,
          width: 1160,
          height: 46,
          borderRadius: 6,
          background: P.card,
          border: `2px solid ${P.accent}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingLeft: 20,
          fontSize: 15,
          fontWeight: 700,
          color: P.ink,
        }}
      >
        <span>✅</span>
        <span>Every call checks its budget before it runs</span>
      </div>
    </div>
  );
};

/** b2 only — targetOverrun's number + progress bar leave the frame's lower-middle band
 *  empty. WAVE C FIX (2026-12-18, 24/48). */
const OverrunFill: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B2 || frame >= B3) return null;
  const t = tween(sec(frame, B2 + 20, 30), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 410,
        width: 1140,
        height: 170,
        borderRadius: 6,
        background: P.card,
        border: `2px solid ${P.danger}`,
        fontFamily,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 32px",
        boxSizing: "border-box",
        opacity: t,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.danger }}>WHY IT MATTERED</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: P.ink, marginTop: 10, lineHeight: 1.35 }}>
        No cap existed — one bad week alone spent almost 12x the new 400,000-token weekly budget
      </div>
    </div>
  );
};

/** b1 only — names the product as a plain small plate (blind-viewer rule): no product name
 *  or company was shown anywhere before this fix. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <Arrive at={B1 + 4} kind="wipe" box={{ x: 40, y: 14, w: 760, h: 50 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 14,
          width: 760,
          height: 50,
          background: "rgba(0,0,0,0.82)",
          borderRadius: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 0.2,
          fontFamily,
        }}
      >
        Klient — map CRM for local businesses in 6 Innlandet towns. This is its AI budget check.
      </div>
    </Arrive>
  );
};

/** b4 only — glosses "SQLite snapshot", the one unexplained technical term in the clip. */
const SqliteGloss: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B4 + 40 || frame >= B5) return null;
  return (
    <Arrive at={B4 + 40} kind="rise" box={{ x: 40, y: 14, w: 480, h: 50 }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 14,
          width: 480,
          padding: "8px 14px",
          background: "rgba(0,0,0,0.72)",
          borderRadius: 6,
          color: "#fff",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: 0.2,
          lineHeight: 1.4,
          fontFamily,
        }}
      >
        "SQLite snapshot" = a local save file the paused run resumes from — no restart from zero.
      </div>
    </Arrive>
  );
};

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B5) return null;

  const t = sec(frame, B5, fps);
  const punch = punchScale(t, 0);
  const underline = tween(t, 0.2, 0.7, ease.power3Out);
  const chips = ["29% less input text", "Resumes from saved snapshot", "No re-crawl, no re-ask"];

  return (
    <AbsoluteFill style={{ background: STAGE, fontFamily }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 28% 40%, ${P.accentBg} 0%, ${STAGE} 62%)`,
        }}
      />
      <div style={{ position: "absolute", left: 80, top: 130, transform: `scale(${punch})`, transformOrigin: "left top" }}>
        <div style={{ fontSize: 240, fontWeight: 900, color: P.accent, lineHeight: 0.85, letterSpacing: -4 }}>58%</div>
      </div>
      <div style={{ position: "absolute", left: 86, top: 420, fontSize: 40, fontWeight: 800, color: "#F5F7FA", letterSpacing: 3 }}>
        PHOTO TOKENS CUT
      </div>
      <div style={{ position: "absolute", left: 86, top: 480, width: underline * 560, height: 4, background: P.accent }} />
      <div style={{ position: "absolute", left: 86, top: 502, fontSize: 24, fontWeight: 700, color: "#B9C2CC" }}>
        Duplicate pages trimmed from the text too.
      </div>
      {chips.map((label, i) => {
        const at = B5 + 34 + i * 18;
        if (frame < at) return null;
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: 700,
              top: 150 + i * 68,
              width: 420,
              height: 56,
              borderRadius: 6,
              background: P.successBg,
              border: `2px solid ${P.successEdge}`,
              display: "flex",
              alignItems: "center",
              gap: 12,
              paddingLeft: 18,
              fontSize: 18,
              fontWeight: 700,
              color: P.success,
              transform: `scale(${sc})`,
              transformOrigin: "left center",
            }}
          >
            <span>✅</span>
            <span>{label}</span>
          </div>
        );
      })}
      {(() => {
        const capAt = B5 + 34 + 2 * 18 + 14;
        if (frame < capAt) return null;
        const pulse = 1 + 0.025 * Math.sin(sec(frame, capAt, fps) * 3.4);
        return (
          <div
            style={{
              position: "absolute",
              left: 688,
              top: 138,
              width: 444,
              height: 68 * 3 + 12,
              borderRadius: 10,
              border: `2px solid ${P.success}`,
              transform: `scale(${pulse})`,
              transformOrigin: "center",
              opacity: 0.6,
            }}
          />
        );
      })()}
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="costLedger"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          title: "One week, all spend",
          unit: " tokens",
          lines: [
            { label: "12 runs that finished with images", value: 2230000 },
            { label: "14 runs that paused with nothing", value: 2440000 },
          ],
          totalLabel: "4.67M tokens, one week",
        }}
      />
      <ProductPlate />

      {/* b2 — that week's spend against the new cap, no backdrop (dark stage) */}
      <MotionInsert
        effect="targetOverrun"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          label: "One bad week, 26 analyses",
          value: 4670000,
          target: 400000,
          unit: " tokens",
          note: "no cap existed then",
        }}
      />
      <OverrunFill />

      {/* b3 — the analogy: no recording to show, dark stage */}
      <MotionInsert
        effect="keywordCaption"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{ line1: "No cap. No pause.", line2: "Like a parking meter that never stops.", keywords: ["cap", "pause", "meter"] }}
      />
      <ShiftFill />

      {/* b4 — the budget check and resume, over a second recording of the feature's own page */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Call starts", "Budget checked first", "Paused run saved", "Resume from snapshot"],
          result: "No wasted tokens",
          system: "SQLite snapshot",
        }}
      />
      <SqliteGloss />

      <Badge />

      {/* b5 — hero-number finale, holds to END */}
      <Finale />
    </AbsoluteFill>
  );
};

export const FeatureSpendingLimitsCheckedBeforeK39: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
