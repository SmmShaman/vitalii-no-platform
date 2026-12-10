// FeaturePublicPricePageExistsK15 — feature k15 — 1280x720, 915 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood violet. Motion direction (feature-motion skill, 2026-10-07).
//
// A horizontal TimelineRail crawls continuously left-to-right across all five beats —
// that unbroken creep from PRIVATE LINK to PUBLIC PAGE to FOUND is the persistent
// archetype element (bottom band, y >= 606); delete it and the clip stops reading
// as a timeline.
//
// Beat → effect (data only from the feature row + commit ce010c4 — no invented numbers):
// b1 15-176   "there's nothing to show them" keywordCaption over the public features
//             hub (backdrop). Rail starts at PRIVATE LINK, 0%.
// b2 176-347  "prices lived behind a private cabinet link" cornerTags: the gap (only
//             emailed to leads / no public page / not found by search), over the top
//             of the feature's own page. Rail crawls toward PUBLIC PAGE.
// b3 347-545  "tjenester.vitalii.no replaces the private link" handoffExplain: private
//             link only -> public tjenester page, over the middle of the page. Rail
//             reaches PUBLIC PAGE, 50% (commit ce010c4: public landing tjenester.vitalii.no).
// b4 545-715  "cabinet vs public page" featureMatrix: signup form / lead pressure /
//             found by search, over the bottom of the page. Rail crawls toward FOUND.
// b5 715-915  "no runtime log for this product — drawn LogWindow built from the
//             feature's own problem/solution/result facts; holds to the end. Rail
//             reaches FOUND, 100%.
//
// Persistent element: TimelineRail (archetype 1), the product plate + 3 fixed stage
// nodes (PRIVATE LINK / PUBLIC PAGE / FOUND) + a continuously crawling marker, b1
// through b5, in the safe bottom band (y >= 606).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine, WIN_DEFAULT } from "./live-primitives";
import { ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k15.json";

const B1 = 15;
const B2 = 176;
const B3 = 347;
const B4 = 545;
const B5 = 715;
const END = 915;

// violet's native accent reads too saturated on the dark plate; same hue, lighter.
const ACCENT = "#8F7AE8";
const STAGE = "#100C22";

const LT = { x: 40, y: 606, w: 1200, h: 92 };
const RAIL_X = 440;
const RAIL_W = 540;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const TIMELINE_STOPS: { at: number; pct: number; label: string }[] = [
  { at: B1, pct: 0, label: "PRIVATE LINK" },
  { at: B3, pct: 50, label: "PUBLIC PAGE" },
  { at: B5, pct: 100, label: "FOUND" },
];

const TimelineRail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  let stage = 0;
  for (let i = TIMELINE_STOPS.length - 1; i >= 0; i--) {
    if (frame >= TIMELINE_STOPS[i].at) {
      stage = i;
      break;
    }
  }
  const cur = TIMELINE_STOPS[stage];
  const next = TIMELINE_STOPS[stage + 1];
  const span = next ? Math.max(1, next.at - cur.at) : 1;
  const raw = next ? (frame - cur.at) / span : 1;
  const t = raw < 0 ? 0 : raw > 1 ? 1 : raw;
  const pct = next ? mix(ease.power3InOut(t), cur.pct, next.pct) : cur.pct;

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
            top: LT.y + 20,
            width: RAIL_W,
            height: 4,
            background: P.border,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: RAIL_X,
            top: LT.y + 20,
            width: RAIL_W * (pct / 100),
            height: 4,
            background: P.accent,
            borderRadius: 2,
          }}
        />
        {TIMELINE_STOPS.map((stop, i) => {
          const reached = frame >= stop.at;
          const x = RAIL_X + (RAIL_W - 14) * (stop.pct / 100);
          return (
            <React.Fragment key={stop.label}>
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: LT.y + 14,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  background: reached ? P.accent : P.card,
                  border: `2px solid ${reached ? P.accent : P.border}`,
                  boxShadow: reached ? "0 0 0 4px rgba(143,122,232,0.22)" : "none",
                  transform: `scale(${reached ? punchScale(sec(frame, stop.at, fps), 0) : 1})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: x - (i === 0 ? 0 : i === 2 ? 90 : 45),
                  top: LT.y + 36,
                  width: 130,
                  textAlign: i === 0 ? "left" : i === 2 ? "right" : "center",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: reached ? P.ink : P.muted,
                }}
              >
                {stop.label}
              </div>
            </React.Fragment>
          );
        })}
        <div
          style={{
            position: "absolute",
            left: RAIL_X + (RAIL_W - 18) * (pct / 100),
            top: LT.y + 12,
            width: 18,
            height: 18,
            borderRadius: 9,
            background: P.accent,
            boxShadow: "0 0 0 4px rgba(143,122,232,0.22)",
          }}
        />
      </Arrive>
    </div>
  );
};

const LOG_LINES: LogLine[] = [
  { t: "tjenester.vitalii.no", text: "public price page live, no login needed", tone: "ink" },
  { t: "source", text: "same price list mirrored from the private cabinet", tone: "muted" },
  { t: "form", text: "zero signup fields on the page", tone: "accent" },
  { t: "before", text: "prices only reached buyers via an emailed cabinet link", tone: "danger" },
  { t: "now", text: "search engines can index the page directly", tone: "success" },
  { t: "host", text: "served from Cloudflare, same as the cabinet", tone: "muted" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — nothing to show a buyer, over the public hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ line1: "There's nothing", line2: "to show them.", keywords: ["nothing"] }}
      />

      {/* b2 — the gap: price only behind a private link, no public page, no search */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page-top" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Prices lived behind a private cabinet link",
          tags: ["Only emailed to leads", "No public page", "Not found by search"],
        }}
      />

      {/* b3 — tjenester.vitalii.no replaces the private link */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page-mid" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Private link only",
          to: "Public tjenester page",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Same price data as the cabinet", "Built on Cloudflare", "Anyone can open it, no login"],
        }}
      />

      {/* b4 — cabinet vs public page, side by side */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page-deep" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="featureMatrix"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          options: ["Private cabinet", "Public page"],
          rows: [
            { label: "Needs a signup form", values: [true, false] },
            { label: "Pressures the lead", values: [true, false] },
            { label: "Found by search", values: [false, true] },
          ],
        }}
      />

      {/* b5 — no runtime log for this product on the VPS: drawn from the feature-row facts, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={LOG_LINES}
          title="cabinet · public price page"
          from={B5 + 8}
          every={26}
          opacity={1}
          win={WIN_DEFAULT}
          fontSize={21}
        />
      )}

      <TimelineRail />
    </AbsoluteFill>
  );
};

export const FeaturePublicPricePageExistsK15: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
