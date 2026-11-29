// FeatureWorkAheadWatchUninterruptedB35 — feature b35 — 1280x720, 920 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per beat, over the real product as evidence where it fits,
// one owner of the frame, a reading hold at the end of every beat, cuts not fades.
//
// Beat → effect:
// b1 15-182   "the screen cuts off mid-scene the moment the timer hits zero"
//             targetOverrun over the feature's own page (backdrop) — timer hits 0:00
//             while the show is still mid-scene.
// b2 191-360  "same story on YouTube — a video dies mid-clip"
//             cornerTags over the hub (backdrop) — both platforms, same hard cut.
// b3 369-541  "finish the backup task early... the gate hands back a new window"
//             handoffExplain — BEFORE the hard cutoff, NOW a fresh watch window.
// b4 550-695  "a Cloudflare Worker re-bases that window the instant the task is done"
//             pipelineFlow — task done -> Cloudflare Worker -> window re-based.
//             The one tech name in the clip lives here.
// b5 704-875  "each bonus round after that grows one and a half times bigger"
//             ratioBars 1x -> 1.5x; holds to the end, no fade.
//
// Persistent element: the bonus-round card deck (archetype 3), b1 through b5 —
// a tight locked stack that loosens at b3 and fans into ascending sizes at b5,
// landing on the same 1 -> 1.5 the ratioBars effect states.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b35.json";

const B1 = 15;
const B2 = 191;
const B3 = 369;
const B4 = 550;
const B5 = 704;
const END = 920;

const ACCENT = "#1B4B66";
const STAGE = "#101826";

// Deck geometry (1280x720, below the effects' safe bottom at y≈587).
const DECK = { x: 40, y: 606, w: 1200, h: 92 };
const CARD_Y = DECK.y + 20;
const CARD_H = 56;
const CARD_W = 128;
const DECK_N = 4;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3: the tight stack loosens — gap between cards grows.
  const wake = tween(sec(frame, B3, fps), 0, 0.6, ease.power2Out);
  // b5: fan-out — every card after the current one grows toward 1.5x.
  const fan = tween(sec(frame, B5, fps), 0, 0.8, ease.power3InOut);

  const gap = mix(wake, 4, 22);
  const startX = DECK.x + 190;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={DECK} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: DECK.x,
            top: DECK.y,
            width: DECK.w,
            height: DECK.h,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          }}
        />
        <div style={{ position: "absolute", left: DECK.x + 22, top: DECK.y + 16, width: 150 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>BONUS ROUND QUEUE</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 3 }}>Boytasks</div>
        </div>
      </Arrive>

      {Array.from({ length: DECK_N }).map((_, i) => {
        const locked = frame < B3 + 10;
        const scale = i === 1 ? mix(fan, 1, 1.5) : 1;
        const w = CARD_W * scale;
        const x = startX + i * (CARD_W + gap) + (i > 1 ? (scale - 1) * CARD_W : 0);
        const bg = locked ? P.chipBg : i === 0 ? P.successBg : P.accentBg;
        const edge = locked ? P.border : i === 0 ? P.successEdge : P.accentEdge;
        const label = i === 0 ? "now" : i === 1 ? "next" : "queued";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: CARD_Y,
              width: w,
              height: CARD_H,
              background: bg,
              border: `2px solid ${edge}`,
              borderRadius: 4,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              color: P.ink,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the hard cutoff, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="targetOverrun"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ label: "TV / YouTube timer", target: "0:00", actual: "mid-scene", unit: "" }}
      />

      {/* b2 — same hard cut, second platform, over the hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Two screens, same hard cut",
          tags: ["TV: mid-film cutoff", "YouTube: mid-clip cutoff", "Timer hits 0:00", "No warning, no grace"],
        }}
      />

      {/* b3 — the fix: work ahead, get a fresh window */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Hard cutoff at 0:00",
          to: "Fresh watch window",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Finish the reserve task early", "Gate hands back a new window", "No mid-film, no mid-clip cut"],
        }}
      />

      {/* b4 — the one tech name in the clip */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Task marked done", "Cloudflare Worker", "Window re-based"],
          result: "Fresh window starts instantly",
          system: "Cloudflare Worker (edge compute)",
        }}
      />

      {/* b5 — the result, holds to the end, no fade */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Next bonus round size",
          a: { label: "This round", value: 1 },
          b: { label: "Next round", value: 1.5 },
          unit: "x",
          caption: "Grows every time — the queue never runs dry.",
        }}
      />

      <CardDeck />
    </AbsoluteFill>
  );
};

export const FeatureWorkAheadWatchUninterruptedB35: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
