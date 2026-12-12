// FeatureKlientsCampaignReviewAsksK23 — feature k23 — 1280x720, 898 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split duel, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-188   "a campaign could score fine on paper while one photo failed its job"
//             copyCorrection over the features hub (backdrop). The divider sits near
//             centre — chaos and order still roughly even.
// b2 188-407  "the hero that doesn't stop the scroll... nobody knew which, or why"
//             cornerTags over the feature's own page — the two concrete failures named.
// b3 407-608  "the AI answers one question per photo first: deliver, yes or no, why"
//             keywordCaption over the page, scrolled on, plus a LogWindow ("image-review")
//             showing three photos getting their yes/no verdict — the product running.
// b4 608-785  "any photo that fails a hard truth check gets its own line regardless"
//             funnelAbsorption over the page, scrolled further — three different scores,
//             one outcome.
// b5 785-898  "five vague scores became eight"
//             ratioBars, no backdrop — 5 before vs 8 now. Holds to the end.
//
// Persistent element: the split duel (archetype 0) — a sliding vertical divider,
// chaos (danger wash, left) vs order (success wash, right); the divider slides left
// across the whole clip as order wins, b1 through b5. A shrinking "OLD" plate and
// five scattered vague-score chips live only in the chaos half; a running criteria
// tally (5 -> 8) lives bottom-right in the order half.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k23.json";

const B1 = 15;
const B2 = 188;
const B3 = 407;
const B4 = 608;
const B5 = 785;
const END = 898;

/** Accent brightened for the dark stage (mint's native #0B7A5A reads muddy on a plate). */
const ACCENT = "#2ED19B";
const STAGE = "#0A1812";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Divider path: starts near centre, slides left as the new system wins.
const DIVIDER_KEYS: [number, number][] = [
  [B1, 640],
  [B2, 560],
  [B3, 420],
  [B4, 260],
  [B5, 150],
];

function dividerX(frame: number, fps: number): number {
  if (frame <= DIVIDER_KEYS[0][0]) return DIVIDER_KEYS[0][1];
  for (let i = 1; i < DIVIDER_KEYS.length; i++) {
    const [f0, x0] = DIVIDER_KEYS[i - 1];
    const [f1, x1] = DIVIDER_KEYS[i];
    if (frame <= f1) {
      const t = tween(sec(frame, f0, fps), 0, (f1 - f0) / fps, ease.power2Out);
      return mix(t, x0, x1);
    }
  }
  return DIVIDER_KEYS[DIVIDER_KEYS.length - 1][1];
}

const CHAOS_CHIPS: { label: string; x: number; y: number }[] = [
  { label: "Coherence", x: 50, y: 170 },
  { label: "Diversity", x: 140, y: 250 },
  { label: "Role completeness", x: 50, y: 330 },
  { label: "Repeated concepts", x: 140, y: 410 },
  { label: "Idea clarity", x: 50, y: 490 },
];

const TALLY_STARTS: [number, number][] = [
  [B1, 5],
  [B5, 8],
];

function tallyValue(frame: number): number {
  let v = TALLY_STARTS[0][1];
  for (const [f, val] of TALLY_STARTS) if (frame >= f) v = val;
  return v;
}

/**
 * ratioBars (b5) self-centers within the stage, leaving the corners the split-duel's
 * own "NEW" plate (top-right) and criteria tally (bottom-right) don't reach mostly
 * empty — a small labelled card per empty band, restating only that beat's own given
 * text, fills them without inventing facts. Kept clear of both corner elements.
 */
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string }> = ({ from, box, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power2Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: P.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
    </div>
  );
};

const SplitDuel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const dx = dividerX(frame, fps);
  const tally = tallyValue(frame);
  const tallyAt = TALLY_STARTS.find(([f]) => f === Math.max(...TALLY_STARTS.filter(([f]) => f <= frame).map(([f]) => f)))?.[0] ?? B1;
  const tallyScale = punchScale(sec(frame, tallyAt, fps), 0);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* the two washes */}
      <div style={{ position: "absolute", left: 0, top: 0, width: dx, height: 720, background: P.dangerBg, opacity: 0.4 }} />
      <div style={{ position: "absolute", left: dx, top: 0, width: 1280 - dx, height: 720, background: P.successBg, opacity: 0.32 }} />
      <div style={{ position: "absolute", left: dx - 2, top: 0, width: 4, height: 720, background: P.ink }} />
      <div
        style={{
          position: "absolute",
          left: dx - 14,
          top: 346,
          width: 28,
          height: 28,
          borderRadius: 14,
          background: P.ink,
        }}
      />

      {/* OLD plate, bottom-left-ish; hides once the chaos zone is too narrow to hold it */}
      {dx > 260 && (
        <Arrive at={B1 + 4} kind="wipe" box={{ x: 24, y: 24, w: 200, h: 88 }} dur={0.4}>
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 24,
              width: 200,
              height: 88,
              background: P.card,
              border: `2px solid ${P.dangerEdge}`,
              borderRadius: 4,
              padding: "8px 14px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.8, color: P.danger }}>OLD</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>5 vague scores, no weights</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: P.danger, marginTop: 4 }}>↓ the 5 below, unweighted</div>
          </div>
        </Arrive>
      )}

      {/* product plate, bottom-left in the chaos zone; b1 only, named once and clearly */}
      {frame < B2 && (
        <Arrive at={B1 + 2} kind="wipe" box={{ x: 24, y: 600, w: 280, h: 72 }} dur={0.4}>
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 600,
              width: 280,
              height: 72,
              background: P.card,
              border: `2px solid ${P.ink}`,
              borderRadius: 4,
              padding: "8px 14px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: P.ink }}>Klient</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: P.ink, marginTop: 4 }}>map CRM — 6 Innlandet towns</div>
          </div>
        </Arrive>
      )}

      {/* NEW plate, top-right; the order zone only ever grows */}
      <Arrive at={B1 + 10} kind="wipe" box={{ x: 1024, y: 24, w: 232, h: 64 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 1024,
            top: 24,
            width: 232,
            height: 64,
            background: P.card,
            border: `2px solid ${P.successEdge}`,
            borderRadius: 4,
            padding: "8px 14px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.8, color: P.success }}>NEW</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>8 weighted, one job each</div>
        </div>
      </Arrive>

      {/* scattered vague-score chips: swallowed one by one as the divider passes them */}
      {CHAOS_CHIPS.map((c, i) => {
        if (c.x + 90 > dx) return null;
        const at = B1 + 20 + i * 10;
        if (frame < at) return null;
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={c.label}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              width: 150,
              padding: "8px 12px",
              background: P.card,
              border: `2px solid ${P.dangerEdge}`,
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 700,
              color: P.danger,
              transform: `scale(${sc})`,
              boxSizing: "border-box",
            }}
          >
            {c.label}
          </div>
        );
      })}

      {/* running criteria tally, bottom-right in the order zone */}
      <div
        style={{
          position: "absolute",
          left: 1060,
          top: 630,
          width: 196,
          height: 64,
          borderRadius: 4,
          background: P.success,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${tallyScale})`,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
        }}
      >
        <div style={{ fontSize: 26, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{tally}</div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2 }}>criteria</div>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const logOpacity = cut(frame, B3, B4) === 1 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — looked fine on paper, over the features hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="copyCorrection"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ wrong: "Scored fine on paper", right: "One photo quietly failed its job", label: "The gap" }}
      />

      {/* b2 — two named failures, nobody knew which or why, over the feature's own page */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Which photo failed, and why?",
          tags: ["Hero doesn't stop scroll", "Promo shot, nothing to buy", "No one knew which, or why"],
        }}
      />

      {/* b3 — one question per photo, plus the product actually running the check */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="keywordCaption"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{ line1: "One question per photo", line2: "Yes, no, and why", keywords: ["one question", "yes or no", "why"] }}
      />
      <LogWindow
        title="image-review"
        from={B3 + 14}
        every={16}
        opacity={logOpacity}
        win={{ x: 700, y: 160, w: 500, h: 320 }}
        fontSize={20}
        lines={[
          { t: "IMG 1", text: "hero — stops the scroll? yes", tone: "success" },
          { t: "IMG 2", text: "promo — nothing to buy? no", tone: "danger" },
          { t: "IMG 3", text: "staff — matches role? yes", tone: "success" },
        ]}
      />

      {/* b4 — any score, same outcome if the check fails, over the page scrolled further */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page3" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{ inputs: ["Scores fine", "Scores great", "Scores perfect"], result: "Still flagged on its own line" }}
      />
      <FillBand from={B4 + 90} box={{ x: 40, y: 24, w: 960, h: 56 }} text="3 scores through — truth boundary flags it anyway" />

      {/* b5 — the result, no backdrop (never the page or hub), holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{ title: "Scoring criteria, per photo", a: { label: "Before", value: 5 }, b: { label: "Now", value: 8 }, unit: "criteria" }}
      />
      <FillBand from={B5 + 20} box={{ x: 40, y: 24, w: 950, h: 64 }} text="Scoring criteria, per photo" />
      <FillBand from={B5 + 35} box={{ x: 40, y: 630, w: 980, h: 72 }} text="Before 5 → Now 8 criteria" />

      <SplitDuel />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCampaignReviewAsksK23: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
