// FeatureKlientLetsYouPreviewK24 — feature k24 — 1280x720, 825 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
// Rebuilt 2026-12-18 (directing-gate fix): was staged end-to-end as archetype 1 timeline
// ribbon; rebuilt as archetype 2 zoom-in per lux-batch-instructions.md STEP 0. Also:
// b5's ratioBars crashed on a.value=1.75 / b.value=0 (no ratio exists when a side is
// zero) — replaced with handoffExplain, which needs no ratio.
//
// Zoom-in: one continuous camera push across the three real recordings — wide on the
// features hub at b1, zooming steadily tighter into the feature's own page through b2
// and b3 (scrolled further each beat). Video runs out at b4 (gate 2: the saved drafts
// are drawn, not recorded) so the camera's job ends there and the last two beats cut to
// full-frame drawn payoffs, the way FeatureKlientsFreeGiftPageK25 ends its own push.
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-161   "the only way to see a prompt was to generate the image or video"
//             titleTakeover over the features hub (backdrop), camera at its widest (scale 1.0).
// b2 161-360  "1.75 credits on an image or 37.5 on a video just to read the words"
//             costLedger over the feature's own page — the two real costs listed and
//             summed, camera easing in (~1.08).
// b3 360-510  "runs only the writing, review and translation steps... stops there"
//             pipelineFlow over the feature's own page, scrolled further — four stages,
//             the one tech name (Node.js) sits as the pipeline's system caption, camera
//             at its tightest on the video (~1.2).
// b4 510-632  "draft is saved... in English and Ukrainian, up to 10 past drafts kept"
//             drawn: two hand-drawn draft panes (EN / UA) side by side, full-frame —
//             no live backdrop, no catalog effect, the archetype's push has nowhere
//             left to go so it cuts to the drawn payoff instead.
// b5 632-825  "zero credits, down from 1.75... Generation itself is unchanged"
//             handoffExplain, no backdrop — 1.75-credit preview handed off to a free
//             one, generation itself untouched. Holds to the end.
//
// Persistent element: the single continuous camera push (b1-b3) is the archetype itself —
// scale and focal point only ever move forward, never reset, across the whole live-video
// span, which is what reads this clip as "zoom-in" rather than a cut-only sequence.

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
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

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The one camera move the live portion rides: wide on the hub, tight by the page's own detail. */
const ZoomStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [B1, B2, B3, B4], [1.0, 1.08, 1.2, 1.32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ox = interpolate(frame, [B1, B2, B3, B4], [0.5, 0.56, 0.64, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const oy = interpolate(frame, [B1, B2, B3, B4], [0.5, 0.48, 0.45, 0.42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `scale(${scale})`,
        transformOrigin: `${ox * 100}% ${oy * 100}%`,
      }}
    >
      {children}
    </div>
  );
};

// -- Fill panel: WAVE C FIX (2026-12-18) — b3 (pipelineFlow, 14/48) and b5 (handoffExplain,
// 12/48) both left most of the canvas dark around a small centred diagram. Adds labelled
// bordered cards using only facts already present in the beat's own data. --
const FillPanel: React.FC<{ x: number; y: number; w: number; h: number; kicker: string; body: string }> = ({
  x,
  y,
  w,
  h,
  kicker,
  body,
}) => {
  const palette = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        padding: "16px 28px",
        background: "rgba(20,14,40,0.8)",
        border: `2px solid ${palette.accentEdge}`,
        borderRadius: 8,
        fontFamily,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      <div style={{ color: ACCENT, fontSize: 13, fontWeight: 800, letterSpacing: "0.09em", textTransform: "uppercase" }}>
        {kicker}
      </div>
      <div style={{ color: "rgba(245,245,242,0.88)", fontSize: 23, lineHeight: 1.35, marginTop: 8, fontWeight: 700 }}>
        {body}
      </div>
    </div>
  );
};

const DraftComparePanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (cut(frame, B4, B5) !== 1) return null;

  const panelBox = { x: 90, y: 90, w: 1100, h: 470 };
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
            padding: 28,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: P.accent }}>EN DRAFT</div>
          {lines.map((l, i) => (
            <div key={i} style={{ fontSize: 17, fontWeight: 600, color: P.ink, marginTop: 24 + i * 2 }}>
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
            padding: 28,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1.6, color: P.ink }}>UA DRAFT</div>
          {lines.map((l, i) => (
            <div key={i} style={{ fontSize: 17, fontWeight: 600, color: P.muted, marginTop: 24 + i * 2 }}>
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
      {/* b1-b3 — the one continuous camera push, over the three real recordings */}
      {frame < B4 && (
        <ZoomStage>
          {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
          {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} />}
          {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
        </ZoomStage>
      )}

      {/* b1 — the old way: generate first to read the words, over the features hub */}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Pay just to read your own words", kicker: "The only way to see a prompt was to generate it" }}
      />

      {/* b2 — the real cost of a glance, over the feature's own page */}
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
      {cut(frame, B3, B4) === 1 && (
        <>
          <FillPanel
            x={72}
            y={30}
            w={1136}
            h={130}
            kicker="Why it stops there"
            body="Writing, review and translation all run through the queue — nothing renders an image or video until you ask."
          />
          <FillPanel x={72} y={560} w={1136} h={110} kicker="Result" body="Draft saved — no image, no video." />
        </>
      )}

      {/* b4 — archetype-only: the saved EN/UA drafts, drawn, full-frame, no live backdrop */}
      <DraftComparePanel />

      {/* b5 — the result, no backdrop (never the page or hub), holds to the end */}
      <MotionInsert
        effect="handoffExplain"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          from: "1.75 credits to preview a prompt",
          to: "0 credits to preview a prompt",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Free to read, pay only once you generate", "Generation itself is unchanged"],
        }}
      />
      {cut(frame, B5, END) === 1 && (
        <>
          <FillPanel
            x={72}
            y={30}
            w={1136}
            h={120}
            kicker="The change"
            body="Previewing a prompt used to cost 1.75 credits — now it's free."
          />
          <FillPanel
            x={72}
            y={570}
            w={1136}
            h={100}
            kicker="Unchanged"
            body="Generation itself still costs the same as before."
          />
        </>
      )}
    </AbsoluteFill>
  );
};

export const FeatureKlientLetsYouPreviewK24: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
