// FeatureKlientLetsYouPreviewK24 — feature k24 — 1280x720, 825 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-161   "the only way to see a prompt was to generate the image or video"
//             titleTakeover over the features hub (backdrop). The timeline ribbon's
//             first stamp lands under the title and the product name plate shows.
// b2 161-360  "1.75 credits on an image or 37.5 on a video just to read the words"
//             costLedger over the feature's own page — the two real costs listed and summed.
// b3 360-510  "runs only the writing, review and translation steps... stops there"
//             pipelineFlow over the feature's own page, scrolled further — four stages,
//             the one tech name (Node.js) sits as the pipeline's system caption.
// b4 510-632  "draft is saved... in English and Ukrainian, up to 10 past drafts kept"
//             drawn: the ribbon carries two hand-drawn draft panes (EN / UA) side by
//             side — no live backdrop, no catalog effect, the archetype alone fills the frame.
// b5 632-825  "zero credits, down from 1.75... Generation itself is unchanged"
//             ratioBars, no backdrop — 1.75 credits before vs 0 credits now. Holds to the end.
//
// Persistent element: the timeline ribbon (archetype 1) — five stamps landing left to
// right, product-name plate bottom-left — survives every beat, b1 through b5, in the
// bottom band (y >= 600).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k24.json";

const B1 = 15;
const B2 = 161;
const B3 = 360;
const B4 = 510;
const B5 = 632;
const END = 825;

/** Accent brightened for the dark stage (violet's native #5B37D4 reads muddy on a plate). */
const ACCENT = "#8F6FFF";
const STAGE = "#140E28";

// Timeline ribbon geometry (1280x720, below the effects' safe bottom at y ~ 600).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const RIBBON_Y = LT.y + 46;
const RIBBON_X0 = 300;
const RIBBON_X1 = 1220;
const STAMP_XS = [340, 550, 760, 970, 1180];
const STAMP_STARTS = [B1, B2, B3, B4, B5];
const STAMP_LABELS = ["ASK", "COST", "DRAFT", "COMPARE", "FREE"];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const draw = tween(sec(frame, B1 + 10, fps), 0, 0.6, ease.power3InOut);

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 14, width: 220 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.25 }}>
            Preview a prompt
            <br />
            before you pay
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: RIBBON_X0,
            top: RIBBON_Y - 1,
            width: (RIBBON_X1 - RIBBON_X0) * draw,
            height: 2,
            background: P.border,
          }}
        />
      </Arrive>

      {STAMP_XS.map((sx, i) => {
        const at = STAMP_STARTS[i] + 4;
        if (frame < at) return null;
        const sc = punchScale(sec(frame, at, fps), 0);
        const lit = frame >= B5 && i === STAMP_XS.length - 1;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0 }}>
            <div
              style={{
                position: "absolute",
                left: sx - 16,
                top: RIBBON_Y - 16,
                width: 32,
                height: 32,
                borderRadius: 16,
                background: lit ? P.success : P.accent,
                border: `2px solid ${lit ? P.successEdge : P.accentEdge}`,
                transform: `scale(${sc})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: sx - 30,
                top: RIBBON_Y + 20,
                width: 60,
                textAlign: "center",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1.4,
                color: P.muted,
                transform: `scale(${sc})`,
              }}
            >
              {STAMP_LABELS[i]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DraftComparePanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (cut(frame, B4, B5) !== 1) return null;

  const panelBox = { x: 90, y: 96, w: 1100, h: 400 };
  const badgeAt = B4 + 62;
  const badgeScale = frame >= badgeAt ? punchScale(sec(frame, badgeAt, fps), 0) : 0;

  const lines = [
    "Hero shot — new angle on the map pin",
    "Promo shot — \"Book this week\" CTA",
    "Staff photo — front desk, natural light",
  ];

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B4 + 6} kind="wipe" box={panelBox} dur={0.5}>
        <div
          style={{
            position: "absolute",
            left: panelBox.x,
            top: panelBox.y,
            width: 520,
            height: panelBox.h,
            background: P.accentBg,
            border: `2px solid ${P.accentEdge}`,
            borderRadius: 4,
            padding: 24,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: P.accent }}>EN DRAFT</div>
          {lines.map((l, i) => (
            <div key={i} style={{ fontSize: 17, fontWeight: 600, color: P.ink, marginTop: 20 + i * 2 }}>
              {l}
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: panelBox.x + 580,
            top: panelBox.y,
            width: 520,
            height: panelBox.h,
            background: P.card,
            border: `2px solid ${P.border}`,
            borderRadius: 4,
            padding: 24,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: P.ink }}>UA DRAFT</div>
          {lines.map((l, i) => (
            <div key={i} style={{ fontSize: 17, fontWeight: 600, color: P.muted, marginTop: 20 + i * 2 }}>
              {l}
            </div>
          ))}
        </div>
      </Arrive>
      {frame >= badgeAt && (
        <div
          style={{
            position: "absolute",
            left: panelBox.x + panelBox.w / 2 - 110,
            top: panelBox.y - 36,
            width: 220,
            height: 56,
            borderRadius: 4,
            background: P.success,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 800,
            transform: `scale(${badgeScale})`,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        >
          0 CREDITS SPENT
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: panelBox.x,
          top: panelBox.y + panelBox.h + 24,
          width: panelBox.w,
          textAlign: "center",
          fontSize: 15,
          fontWeight: 700,
          color: P.muted,
        }}
      >
        Up to 10 past drafts kept per role
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the old way: generate first to read the words, over the features hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Pay just to read your own words", kicker: "The only way to see a prompt was to generate it" }}
      />

      {/* b2 — the real cost of a glance, over the feature's own page */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="costLedger"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Cost just to glance at a draft",
          unit: "credits",
          lines: [
            { label: "New image prompt", value: 1.75 },
            { label: "New video prompt", value: 37.5 },
          ],
          totalLabel: "Spent before you even knew it was better",
        }}
      />

      {/* b3 — the preview mode stages, over the feature's own page, scrolled on */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["AI writes it", "AI reviews it", "Translates it", "Stops here"],
          result: "Draft saved — no image, no video",
          system: "Generation queue (Node.js)",
        }}
      />

      {/* b4 — archetype-only: the saved EN/UA drafts, drawn, no live backdrop */}
      <DraftComparePanel />

      {/* b5 — the result, no backdrop (never the page or hub), holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "Credits to preview one prompt",
          a: { label: "Before", value: 1.75 },
          b: { label: "Now", value: 0 },
          unit: "credits",
          caption: "Free to read, pay only once you generate",
        }}
      />

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureKlientLetsYouPreviewK24: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
