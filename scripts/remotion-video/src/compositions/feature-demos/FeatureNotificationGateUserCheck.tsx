// FeatureNotificationGateUserCheck — feature j56 — 1280x720, 979 frames @ 30fps, VOICE-SYNCED.
// archetype 7 (hero number), mood mint. Motion direction (feature-motion skill).
//
// One enormous figure owns a full-width band at the top of the frame for the whole
// clip and morphs — 0 (no threshold, every match sounds the same) -> 2 (two people,
// one shared inbox) -> 1 (one evening summary line) -> 0 (zero touches on someone
// else's application) -> 40 (card_notify_min_score, the default threshold, tunable
// per person). Every beat below it is the evidence: the feature's own page and hub
// for b1-b3 (shots/j56.json), a drawn handoffExplain for b4 (no public commit is
// verified for j56, so the mechanism is drawn with the real field names —
// application.user_id, manual_review — instead of a diff), and a drawn ratio for
// b5 that holds to the end. Data only from the j56 feature row.
//
// Beat -> effect:
// b1 15-178    "Weak job matches used to trigger a Telegram alert just as loud as
//              a perfect fit."
//              cornerTags over the feature's own page. Hero: 0.
// b2 178-395   "And once two people shared the same system, nothing stopped an
//              assistant from touching someone else's application by mistake."
//              statusFocus over the hub. Hero: 2.
// b3 395-589   "Now everyone sets their own alert threshold — weak matches land
//              in one evening summary line instead."
//              pipelineFlow over the page, scrolled lower. Hero: 1.
// b4 589-774   "And before acting on any application, the system checks whose
//              it is, and stops on a mismatch."
//              handoffExplain, drawn: application.user_id checked before acting,
//              flags manual_review on a mismatch (no public commit to show). Hero: 0.
// b5 774-979   "That threshold defaults to forty, tunable per person instead of
//              fixed for everyone."
//              ratioBars, drawn, holds to the end. Hero: 40.
//
// Persistent element: the hero number band (archetype 7), b1 through b5.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j56.json";

const B1 = 15;
const B2 = 178;
const B3 = 395;
const B4 = 589;
const B5 = 774;
const END = 979;

const ACCENT = "#0B7A5A";
const STAGE = "#0F2017";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// handoffExplain (b4) and ratioBars (b5) both leave the band between the hero
// number (top, y40-~300) and the tech caption (bottom-left, from b4) mostly
// empty at the measured midpoint frame — a small labelled card per empty band,
// restating only that beat's own given text, fills them without inventing facts.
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

const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  const { value, caption, color } =
    frame < B2
      ? { value: "0", caption: "no threshold — every match sounds the same", color: P.danger }
      : frame < B3
      ? { value: "2", caption: "two people, one shared inbox", color: P.danger }
      : frame < B4
      ? { value: "1", caption: "one evening summary line instead of pings", color: P.accent }
      : frame < B5
      ? { value: "0", caption: "zero touches on someone else's application", color: P.success }
      : { value: "40", caption: "card_notify_min_score — tunable per person", color: P.success };

  return (
    <div style={{ position: "absolute", left: 0, top: 40, width: 1280, textAlign: "center", fontFamily }}>
      <div style={{ fontSize: 210, fontWeight: 800, lineHeight: 1, color }}>{value}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: P.ink, marginTop: 8 }}>{caption}</div>
    </div>
  );
};

const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B3) return null;
  return (
    <Arrive at={B1 + 4} kind="wipe" box={{ x: 20, y: 4, w: 420, h: 32 }} dur={0.4}>
      <div style={{ position: "absolute", left: 20, top: 4, fontSize: 14, fontWeight: 700, color: P.muted, fontFamily }}>
        JobBot — applies to jobs in Norway on its own
      </div>
    </Arrive>
  );
};

const TechCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B4) return null;
  return (
    <Arrive at={B4 + 4} kind="rise" box={{ x: 24, y: 672, w: 330, h: 32 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 672,
          padding: "5px 10px",
          borderRadius: 4,
          background: P.accentBg,
          border: `1px solid ${P.accentEdge}`,
          fontSize: 12,
          fontWeight: 700,
          color: P.accent,
          fontFamily,
        }}
      >
        card_notify_min_score — the per-user alert threshold
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: every match sounds the same */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Every match sounds the same",
          tags: ["Weak match", "Strong match", "Same alert"],
        }}
      />

      {/* b2 — nothing stopped a mistaken touch on a shared system */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="statusFocus"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "One shared inbox",
          claims: [
            { text: "Applications kept separate by owner", verdict: "no" },
            { text: "Mistaken touches possible", verdict: "yes" },
          ],
        }}
      />

      {/* b3 — the fix: weak matches land in one evening summary line */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Weak match found", "Checked against threshold", "Routed to evening summary"],
          result: "No immediate alert",
        }}
      />

      {/* b4 — the mechanism: application.user_id check before acting, stops on a mismatch (no public commit to show) */}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Any assistant could act",
          to: "application.user_id checked first",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Checks application.user_id against the operator", "Flags manual_review on a mismatch"],
        }}
      />
      <FillBand from={B4 + 40} box={{ x: 150, y: 340, w: 980, h: 80 }} text="BEFORE → NOW" />
      <FillBand from={B4 + 55} box={{ x: 150, y: 560, w: 620, h: 72 }} text="Flags manual_review on a mismatch" />

      {/* b5 — the result: default threshold 40, tunable per person, holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "Alert threshold",
          a: { label: "Default", value: 40 },
          b: { label: "Power user", value: 75 },
          unit: "score",
          caption: "Tunable per person",
        }}
      />
      <FillBand from={B5 + 40} box={{ x: 150, y: 340, w: 980, h: 80 }} text="Alert threshold" />
      <FillBand from={B5 + 55} box={{ x: 150, y: 560, w: 980, h: 72 }} text="40 default, 75 power user — tunable per person" />

      <ProductPlate />
      <TechCaption />
      <Hero />
    </AbsoluteFill>
  );
};

export const FeatureNotificationGateUserCheck: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
