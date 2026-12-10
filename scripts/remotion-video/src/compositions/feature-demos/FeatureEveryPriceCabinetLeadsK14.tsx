// FeatureEveryPriceCabinetLeadsK14 — feature k14 — 1280x720, 901 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood mint. Motion direction (feature-motion skill, 2026-10-07).
//
// Two sides fight for the frame in the bottom band (y >= 606): BEFORE (one item,
// email and wait) fades as NOW (every package, one shared form) rises — that duel,
// decided once at b3 and held through the end, is the persistent archetype element;
// delete it and the clip stops reading as a split-duel.
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-227   "a client is watching their free video, excited — and there's
//             nothing else to buy" cornerTags over the public features hub.
//             Duel starts fully on BEFORE.
// b2 227-413  "only one item in the whole cabinet could be bought" keywordCaption
//             over the top of the feature's own page. Still BEFORE.
// b3 413-586  "now every package links straight to one shared order form"
//             handoffExplain: one item -> every package, over the middle of the
//             page. Duel flips to NOW.
// b4 586-733  "it works instantly with JavaScript, or falls back safely if it's
//             off" handoffExplain: JS off -> plain link fallback, JS on -> the
//             form opens instantly, over the bottom of the page.
// b5 733-901  "what used to take days of email now takes one form submission"
//             drawn LogWindow (no runtime log exists for this product — lines
//             built from the problem/solution/result facts); holds to the end.
//
// Persistent element: a BEFORE/NOW duel (archetype 0) either side of a VS badge,
// product plate on the left, b1 through b5, in the safe bottom band (y >= 606).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine, WIN_DEFAULT } from "./live-primitives";
import { ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k14.json";

const B1 = 15;
const B2 = 227;
const B3 = 413;
const B4 = 586;
const B5 = 733;
const END = 901;

// mint's native accent reads too pale on the dark plate; same hue, deeper.
const ACCENT = "#1E9E73";
const STAGE = "#0B1714";

const LT = { x: 40, y: 606, w: 1200, h: 92 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / 30;

const DUEL_STOPS: { at: number; pct: number }[] = [
  { at: B1, pct: 0 },
  { at: B3, pct: 100 },
];

const DuelMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  let stage = 0;
  for (let i = DUEL_STOPS.length - 1; i >= 0; i--) {
    if (frame >= DUEL_STOPS[i].at) {
      stage = i;
      break;
    }
  }
  const cur = DUEL_STOPS[stage];
  const next = DUEL_STOPS[stage + 1];
  const span = next ? Math.max(1, next.at - cur.at) : 1;
  const raw = next ? (frame - cur.at) / span : 1;
  const t = raw < 0 ? 0 : raw > 1 ? 1 : raw;
  const pct = next ? mix(ease.power3InOut(t), cur.pct, next.pct) : cur.pct;
  const before = 1 - pct / 100;
  const now = pct / 100;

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 14, width: 190 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: P.muted, marginTop: 3, lineHeight: 1.25 }}>
            CRM for local businesses, six Innlandet towns
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 320,
            top: LT.y + 16,
            width: 300,
            textAlign: "right",
            opacity: 0.35 + 0.65 * before,
            transform: `scale(${0.95 + 0.05 * before})`,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: P.danger }}>BEFORE</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 2 }}>One item · email &amp; wait</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 596,
            top: LT.y + 22,
            width: 48,
            height: 48,
            borderRadius: 24,
            background: P.ink,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${punchScale(sec(frame, B3, 30), 0)})`,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, color: P.card, letterSpacing: 1 }}>VS</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 660,
            top: LT.y + 16,
            width: 300,
            textAlign: "left",
            opacity: 0.35 + 0.65 * now,
            transform: `scale(${0.95 + 0.05 * now})`,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: P.success }}>NOW</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 2 }}>Every package · one form</div>
        </div>
      </Arrive>
    </div>
  );
};

const LOG_LINES: LogLine[] = [
  { t: "before", text: "only one package had a buy button, the rest meant an email", tone: "danger" },
  { t: "now", text: "every price row links straight to the shared order form", tone: "success" },
  { t: "js", text: "opens instantly when JavaScript runs", tone: "ink" },
  { t: "fallback", text: "falls back to a plain link if JavaScript is off", tone: "muted" },
  { t: "result", text: "days of email back-and-forth collapse to one submission", tone: "accent" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — nothing else to buy, over the public hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Nothing else to buy",
          tags: ["One free video", "Just an email", "Then a wait"],
        }}
      />

      {/* b2 — only one item could be bought, everything else meant waiting */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page-top" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        data={{ line1: "Only one item,", line2: "everything else meant waiting.", keywords: ["waiting"] }}
      />

      {/* b3 — every package now links to one shared order form */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page-mid" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Only one item could be bought",
          to: "Every package links to one order form",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Same page as the price list", "One shared form for all packages", "No more calling or emailing"],
        }}
      />

      {/* b4 — instant with JavaScript, safe fallback if it's off */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page-deep" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Falls back to a plain link if JS is off",
          to: "Form opens instantly with JavaScript",
          fromLabel: "JS OFF",
          toLabel: "JS ON",
          points: [
            "Click opens the shared order form either way",
            "Instant popup when JavaScript is running",
            "No more email back-and-forth to buy",
          ],
        }}
      />

      {/* b5 — no runtime log for this product on the VPS: drawn from the feature-row facts, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={LOG_LINES}
          title="cabinet · order flow"
          from={B5 + 8}
          every={26}
          opacity={1}
          win={WIN_DEFAULT}
          fontSize={21}
        />
      )}

      <DuelMeter />
    </AbsoluteFill>
  );
};

export const FeatureEveryPriceCabinetLeadsK14: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
