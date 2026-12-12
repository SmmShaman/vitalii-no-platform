// FeatureKlientsImageReviewerJudgesK22 — feature k22 — 1280x720, 927 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, no verified commit URL this time):
// b1 15-169   "The AI reviewer checking every photo used to get a hint about the intended
//              meaning." cornerTags over the feature's own page (backdrop). Bottom-band
//              badge names the product (KLIENT) and shows "0 of 4 signals checked".
// b2 169-376  "That hint let it excuse what wasn't real: invented gear, a bigger room,
//              staff that don't exist." funnelAbsorption over the page, scrolled deeper —
//              three fabricated excuses funnel into one outcome, badge unchanged.
// b3 376-522  "Now it looks at the photo cold, like a stranger with no context at all."
//              keywordCaption, dark stage (no verified recording of the review code).
// b4 522-707  "A staged photo with even one unconfirmed claim gets blocked before a single
//              image is generated." regionCallout over the features hub. Badge flips
//              0/4 → 4/4 the moment the block fires.
// b5 707-927  "Every element is judged on four fixed, yes-or-no signals, not a hint, not
//              an opinion." pure drawn hero-number reveal — no effect, no backdrop — "4"
//              at fontSize 240 owns the frame (gate 1), four signal chips land beside it,
//              holds to END at full brightness. The last beat is the result, never the
//              page or hub (gate 2).
//
// Persistent element: the hero-number badge (archetype 7), small in the bottom band
// (y >= 600) for b1-b4 so it never competes with an effect; it steps aside for the
// full-frame hero-number finale in b5.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k22.json";

const B1 = 15;
const B2 = 169;
const B3 = 376;
const B4 = 522;
const B5 = 707;
const END = 927;

/** Accent tuned for the dark stage. */
const ACCENT = "#5EA8D8";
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
  const count = flipped ? 4 : 0;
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
          BLIND REVIEW CHECK
        </div>
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 38, display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: 32, fontWeight: 800, color: tone, fontVariantNumeric: "tabular-nums" }}>{count}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: P.ink }}>of 4 signals checked</span>
        </div>
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 80, fontSize: 10.5, fontWeight: 600, color: P.muted, maxWidth: 440 }}>
          Fixed · Yes or no · No hint allowed · No opinion allowed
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
          {flipped ? "ALL CHECKED" : "NO SIGNAL"}
        </div>
      </Arrive>
    </div>
  );
};

/** b3 only — keywordCaption's own content sits centred; this fills the empty top/bottom
 *  margins the dark stage leaves around it. */
const ShiftFill: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = tween(sec(frame, B3 + 6, 30), 0, 0.35, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily, opacity: t }}>
      <div style={{ position: "absolute", left: 60, top: 40, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 38 }}>🔍</div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2, color: P.accent }}>THE SHIFT</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: P.muted, marginTop: 4, maxWidth: 820 }}>
            A hint could excuse what wasn't real — now there is no hint, no excuse
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 548,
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
        <span>👁</span>
        <span>Every photo read exactly as it looks, nothing assumed</span>
      </div>
    </div>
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
  const chips = ["Fixed", "Yes or no", "No hint allowed", "No opinion allowed"];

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
        <div style={{ fontSize: 240, fontWeight: 900, color: P.accent, lineHeight: 0.85, letterSpacing: -4 }}>4</div>
      </div>
      <div style={{ position: "absolute", left: 86, top: 420, fontSize: 44, fontWeight: 800, color: "#F5F7FA", letterSpacing: 4 }}>
        SIGNALS
      </div>
      <div style={{ position: "absolute", left: 86, top: 480, width: underline * 560, height: 4, background: P.accent }} />
      <div style={{ position: "absolute", left: 86, top: 502, fontSize: 24, fontWeight: 700, color: "#B9C2CC" }}>
        Not a hint. Not an opinion.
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
              fontSize: 20,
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
        const capAt = B5 + 34 + 3 * 18 + 14;
        if (frame < capAt) return null;
        const pulse = 1 + 0.025 * Math.sin(sec(frame, capAt, fps) * 3.4);
        return (
          <div
            style={{
              position: "absolute",
              left: 688,
              top: 138,
              width: 444,
              height: 68 * 4 + 12,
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
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          statement: "It knew what each photo should mean",
          tags: ["Hint given first", "Could excuse gaps", "Before judging photos"],
        }}
      />

      {/* b2 — three fabricated excuses funnel into one outcome */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{ inputs: ["Invented gear", "Bigger room", "Staff that don't exist"], result: "All excused as real" }}
      />

      {/* b3 — the shift: no verified recording of the review code, dark stage */}
      <MotionInsert
        effect="keywordCaption"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{ line1: "No hint. No excuse.", line2: "Judged cold, like a stranger.", keywords: ["cold", "stranger"] }}
      />
      <ShiftFill />

      {/* b4 — the block fires, over the features hub */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="regionCallout"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          region: { x: 58, y: 28, w: 32, h: 22 },
          note: "One unconfirmed claim blocks the whole generation",
          label: "BLOCKED",
        }}
      />

      <Badge />

      {/* b5 — hero-number finale, holds to END */}
      <Finale />
    </AbsoluteFill>
  );
};

export const FeatureKlientsImageReviewerJudgesK22: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
