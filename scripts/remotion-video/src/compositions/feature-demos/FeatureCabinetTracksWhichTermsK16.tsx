// FeatureCabinetTracksWhichTermsK16 — feature k16 — 1280x720, 1028 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction (feature-motion skill, 2026-10-07).
//
// The camera keeps closing in, beat by beat, from the whole public hub down to one
// logged record — that escalation is the persistent ZoomRail in the bottom band
// (b1 through b5); delete it and the clip stops reading as a zoom-in.
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-251   "nothing to buy, nothing to prove anyone saw their rights"
//             keywordCaption over the public features hub (backdrop). ZoomRail
//             starts at "WHOLE CABINET" with the Klient product plate.
// b2 251-454  "every price lived behind a cabinet link, no terms page existed"
//             cornerTags: the gap (14-day right to cancel / no terms page / no
//             record kept), over the top of the feature's own page.
// b3 454-703  "terms.mjs now defines 4 versioned pages"
//             handoffExplain: no terms/no version -> 4 versioned terms pages,
//             over the middle of the feature's own page.
// b4 703-866  "every order now records what a buyer actually saw"
//             statusFocus: 3 claims, all now true, over the bottom of the page.
// b5 866-1028 "zero orders used to prove it — every paid order now does"
//             drawn LogWindow (no runtime log exists for this product — lines
//             built from the problem/solution/result numbers); holds to the end.
//
// Persistent element: ZoomRail (archetype 2), the product plate + closing-in
// marker + stage label, b1 through b5, in the safe bottom band (y >= 606).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine, WIN_DEFAULT } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k16.json";

const B1 = 15;
const B2 = 251;
const B3 = 454;
const B4 = 703;
const B5 = 866;
const END = 1028;

// dawn's native accent reads thin on the dark plate; this is the same hue, lighter.
const ACCENT = "#5B8DEF";
const STAGE = "#101826";

const LT = { x: 40, y: 606, w: 1200, h: 92 };
const RAIL_X = 440;
const RAIL_W = 540;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const ZOOM_STOPS: { at: number; pct: number; label: string }[] = [
  { at: B1, pct: 0, label: "WHOLE CABINET" },
  { at: B2, pct: 25, label: "ORDER FLOW" },
  { at: B3, pct: 50, label: "TERMS MODULE" },
  { at: B4, pct: 75, label: "EVERY ORDER" },
  { at: B5, pct: 100, label: "ONE RECORD" },
];

const ZoomRail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  let stage = 0;
  for (let i = ZOOM_STOPS.length - 1; i >= 0; i--) {
    if (frame >= ZOOM_STOPS[i].at) {
      stage = i;
      break;
    }
  }
  const cur = ZOOM_STOPS[stage];
  const next = ZOOM_STOPS[stage + 1];
  const t = next ? tween(sec(frame, cur.at + 10, fps), 0, 0.6, ease.power3InOut) : 1;
  const pct = next ? mix(t, cur.pct, next.pct) : cur.pct;
  const label = next && t > 0.5 ? next.label : cur.label;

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 14, width: 230 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: P.muted, marginTop: 3, lineHeight: 1.25 }}>
            CRM for local businesses, six Innlandet towns
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: RAIL_X,
            top: LT.y + 8,
            width: RAIL_W,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.6,
            color: P.ink,
            textAlign: "right",
          }}
        >
          {label}
        </div>
        <div
          style={{
            position: "absolute",
            left: RAIL_X,
            top: LT.y + 48,
            width: RAIL_W,
            height: 4,
            background: P.border,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: RAIL_X + (RAIL_W - 18) * (pct / 100),
            top: LT.y + 40,
            width: 18,
            height: 18,
            borderRadius: 9,
            background: P.accent,
            boxShadow: "0 0 0 4px rgba(91,141,239,0.22)",
            transform: `scale(${punchScale(sec(frame, cur.at + 10, fps), 0)})`,
          }}
        />
      </Arrive>
    </div>
  );
};

const LOG_LINES: LogLine[] = [
  { t: "terms.mjs", text: "4 pages live: gift · sales · subscription · privacy", tone: "ink" },
  { t: "v1", text: "every page carries a version number", tone: "muted" },
  { t: "rights", text: "14-day withdrawal window spelled out", tone: "ink" },
  { t: "order", text: "terms_open event logged, version seen = v1", tone: "accent" },
  { t: "before", text: "0 orders carried proof terms were shown", tone: "danger" },
  { t: "now", text: "every paid order logs the version a client saw", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — nobody could prove a buyer saw their rights, over the public hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ line1: "Nothing told them,", line2: "nothing proved it.", keywords: ["proved"] }}
      />

      {/* b2 — the gap: no terms page, no record, before the module */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page-top" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "No proof a buyer saw their rights",
          tags: ["14-day right to cancel", "No terms page", "No record kept"],
        }}
      />

      {/* b3 — terms.mjs: 4 versioned pages replace nothing */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page-mid" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "No terms, no version",
          to: "4 versioned terms pages",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Gift, sales, subscription, privacy", "Each tied to a version number", "Built on Cloudflare"],
        }}
      />

      {/* b4 — what every order now records */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page-bottom" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="statusFocus"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Every order now records:",
          claims: [
            { text: "Which terms version was shown", verdict: "yes" },
            { text: "A timestamped terms_open event", verdict: "yes" },
            { text: "The 14-day withdrawal window stated", verdict: "yes" },
          ],
        }}
      />

      {/* b5 — no runtime log for this product on the VPS: drawn from the feature-row numbers, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={LOG_LINES}
          title="cabinet · terms audit"
          from={B5 + 8}
          every={26}
          opacity={1}
          win={WIN_DEFAULT}
          fontSize={21}
        />
      )}

      <ZoomRail />
    </AbsoluteFill>
  );
};

export const FeatureCabinetTracksWhichTermsK16: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
