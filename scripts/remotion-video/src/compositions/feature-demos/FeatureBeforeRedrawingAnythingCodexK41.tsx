// FeatureBeforeRedrawingAnythingCodexK41 — feature k41 — 1280x720, 848 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row: Codex checks product/truth/season
// match on already-paid pictures before any redraw, owner then picks one of three):
// b1 15-162  "a firm that already paid for campaign pictures could end up paying for
//             them again" — keywordCaption over the feature's own page (backdrop).
// b2 162-339 "every new campaign used to draw a fresh set regardless, even when the
//             old ones still fit" — pipelineFlow over the page, scrolled further down.
// b3 339-557 "now Codex checks each old picture against the new campaign's product,
//             truth and season before anything gets redrawn" — handoffExplain, drawn.
//             GalleryZoom: wide view of six paid tiles, camera holds.
// b4 557-634 "it's a receipt check, not a redo" — copyCorrection. GalleryZoom zooms
//             into one focus tile; product/truth/season verdict ticks land one by one.
// b5 634-848 "the Codex check runs first, one of three" — titleTakeover, holds to the
//             end. GalleryZoom pulls back to the three-way choice panel, one selected.
//
// Persistent element: GalleryZoom (archetype 2, camera not fade) — a virtual canvas
// the viewport zooms/pans into, present from b3 onward (b1-b2 play the real page).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k41.json";

const B1 = 15;
const B2 = 162;
const B3 = 339;
const B4 = 557;
const B5 = 634;
const END = 848;

const ACCENT = "#0B7A5A";
const STAGE = "#101A16";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** b1: names the product in a small, plain plate — never competes with the centred insert. */
const ProductPlate: React.FC = () => {
  const P = usePalette();
  return (
    <Arrive at={B1 + 6} kind="wipe" box={{ x: 40, y: 28, w: 640, h: 40 }} dur={0.4}>
      <div style={{ position: "absolute", left: 40, top: 28, width: 640 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: P.ink, background: P.card, display: "inline-block", padding: "6px 12px", borderRadius: 3, boxShadow: "4px 4px 0 rgba(0,0,0,0.5)" }}>
          Klient — a CRM for finding and reaching local businesses across six Innlandet towns
        </div>
      </div>
    </Arrive>
  );
};

/** b2: pipelineFlow leaves the lower frame bare — names the cost in a wide footer band. */
const PipelineFootnote: React.FC = () => {
  const P = usePalette();
  const frame = useCurrentFrame();
  if (cut(frame, B2, B3) !== 1) return null;
  return (
    <Arrive at={B2 + 30} kind="rise" box={{ x: 60, y: 596, w: 1160, h: 76 }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 596,
          width: 1160,
          height: 76,
          background: P.card,
          borderRadius: 4,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          padding: "0 26px",
          boxSizing: "border-box",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1.2, color: P.accent, marginRight: 20, whiteSpace: "nowrap" }}>
          Old flow
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: P.ink }}>
          Every campaign drew a fresh set of pictures, paid for again, win or not
        </div>
      </div>
    </Arrive>
  );
};

const TILES = [
  { product: "Café menu board", season: "winter" },
  { product: "Hair salon chairs", season: "winter" },
  { product: "Bakery counter", season: "autumn" },
  { product: "Gym equipment", season: "winter" },
  { product: "Flower shop stand", season: "spring" },
  { product: "Bike shop window", season: "summer" },
];
const FOCUS_I = 2; // "Bakery counter" — the one the new campaign actually needs

type Cam = { at: number; scale: number; cx: number; cy: number };
const CAM: Cam[] = [
  { at: B3, scale: 1.0, cx: 520, cy: 290 },
  { at: B4, scale: 2.3, cx: 780, cy: 215 },
  { at: B5, scale: 3.0, cx: 780, cy: 440 },
];

const camAt = (frame: number, fps: number): Cam => {
  if (frame <= CAM[0].at) return CAM[0];
  for (let i = 1; i < CAM.length; i++) {
    if (frame < CAM[i].at) {
      const prev = CAM[i - 1];
      const next = CAM[i];
      const t = tween(sec(frame, prev.at, fps), 0, (next.at - prev.at) / fps, ease.power3InOut);
      return {
        at: frame,
        scale: prev.scale + (next.scale - prev.scale) * t,
        cx: prev.cx + (next.cx - prev.cx) * t,
        cy: prev.cy + (next.cy - prev.cy) * t,
      };
    }
  }
  return CAM[CAM.length - 1];
};

/** archetype 2: a canvas the camera zooms/pans into — no fades, the shift IS the motion. */
const GalleryZoom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3) return null;

  const cam = camAt(frame, fps);
  const tx = 640 - cam.cx * cam.scale;
  const ty = 360 - cam.cy * cam.scale;

  const tileW = 220;
  const tileH = 150;
  const gapX = 40;
  const gapY = 30;
  const gridX0 = 400;
  const gridY0 = 160;

  const tickAt = (i: number) => B4 + 16 + i * 26;
  const panelAt = B5 + 70;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, overflow: "hidden", background: STAGE, fontFamily }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, transform: `translate(${tx}px, ${ty}px) scale(${cam.scale})`, transformOrigin: "0 0" }}>
        {TILES.map((tile, i) => {
          const row = Math.floor(i / 3);
          const col = i % 3;
          const x = gridX0 + col * (tileW + gapX);
          const y = gridY0 + row * (tileH + gapY);
          const at = B3 + 10 + i * 8;
          if (frame < at) return null;
          const isFocus = i === FOCUS_I;
          const sc = punchScale(sec(frame, at, fps), 0);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: tileW,
                height: tileH,
                background: P.card,
                border: `3px solid ${isFocus && frame >= B4 ? P.accent : P.border}`,
                borderRadius: 6,
                boxShadow: "6px 6px 0 rgba(0,0,0,0.45)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${sc})`,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, color: P.ink, textAlign: "center", padding: "0 10px" }}>{tile.product}</div>
              <div style={{ marginTop: 8, fontSize: 11, fontWeight: 700, color: P.muted, letterSpacing: 1 }}>PAID · {tile.season.toUpperCase()}</div>

              {/* b4: verdict ticks on the focus tile only, revealed one by one */}
              {isFocus &&
                frame >= B4 && (
                  <div style={{ position: "absolute", left: 0, top: tileH + 10, width: tileW, display: "flex", flexDirection: "column", gap: 4 }}>
                    {[
                      { label: "Product match", ok: true, at: tickAt(0) },
                      { label: "Truth match", ok: true, at: tickAt(1) },
                      { label: "Season match", ok: false, at: tickAt(2) },
                    ].map((v, vi) => {
                      if (frame < v.at) return null;
                      const vsc = punchScale(sec(frame, v.at, fps), 0);
                      const tone = v.ok ? P.success : P.danger;
                      return (
                        <div
                          key={vi}
                          style={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: "#fff",
                            background: tone,
                            borderRadius: 3,
                            padding: "4px 10px",
                            transform: `scale(${vsc})`,
                          }}
                        >
                          {v.ok ? "✓" : "✕"} {v.label}
                        </div>
                      );
                    })}
                  </div>
                )}
            </div>
          );
        })}

        {/* b5: three-way choice panel, camera pulls back to it, one option selected */}
        {frame >= panelAt && (
          <div
            style={{
              position: "absolute",
              left: 650,
              top: 480,
              width: 260,
              height: 170,
              background: P.card,
              border: `3px solid ${P.ink}`,
              borderRadius: 6,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.45)",
              padding: 14,
              transform: `scale(${punchScale(sec(frame, panelAt, fps), 0)})`,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.5, color: P.muted, marginBottom: 8 }}>OWNER PICKS ONE</div>
            {["Keep all", "Redraw unfit", "Redraw all"].map((opt, i) => {
              const picked = i === 1;
              return (
                <div
                  key={opt}
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: picked ? "#fff" : P.ink,
                    background: picked ? P.accent : P.chipBg,
                    border: picked ? "none" : `2px solid ${P.border}`,
                    borderRadius: 4,
                    padding: "6px 10px",
                    marginBottom: 6,
                  }}
                >
                  {picked ? "✓ " : ""}
                  {opt}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — already paid for the pictures, could get billed again, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Already paid for the pictures",
          line2: "could get billed again",
          keywords: ["paid", "again"],
        }}
      />
      <ProductPlate />

      {/* b2 — every new campaign drew a fresh set regardless, even if old ones still fit */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["New campaign", "Draw fresh set", "Pay again"],
          result: "Even if old ones still fit",
          system: "Old flow",
        }}
      />
      <PipelineFootnote />

      {/* b3 — Codex checks product, truth and season before anything gets redrawn */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Always redraw blind",
          to: "Codex checks first",
          points: ["Product match", "Truth match", "Season match", "No repeats"],
        }}
      />

      {/* b4 — it's a receipt check, not a redo */}
      <MotionInsert
        effect="copyCorrection"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{ wrong: "A redo", right: "A receipt check", label: "It's" }}
      />

      {/* b5 — Codex check runs first, owner picks one of three; holds to the end */}
      <MotionInsert
        effect="titleTakeover"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        data={{ title: "Codex checks before redraw", kicker: "Owner picks one of three" }}
      />

      <GalleryZoom />
    </AbsoluteFill>
  );
};

export const FeatureBeforeRedrawingAnythingCodexK41: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
