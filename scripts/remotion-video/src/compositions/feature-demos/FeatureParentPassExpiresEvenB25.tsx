// FeatureParentPassExpiresEvenB25 — feature b25 — 1280x720, 963 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
// RE-SHOOT 2026-12-19: narration and beat windows unchanged; picture rebuilt from
// archetype 1 (timeline ribbon) to archetype 3 (card deck).
//
// Beat -> effect (data only from the feature row; no github commit URL verified tonight):
// b1 15-310   "a parent grants a quick TV pass, could run up to 12h, no guaranteed relock"
//             copyCorrection over the feature's own page (backdrop "page"); carries the
//             one-line Boytasks product plate the viewer test requires.
// b2 310-420  "like a parking meter that never expired after the car left"
//             quoteMarker, dark stage — a pure metaphor beat, stays drawn.
// b3 420-605  "pass now hard-caps at 60 minutes, burns instantly if the kid returns on camera"
//             handoffExplain, dark stage.
// b4 605-811  "a Cloudflare Workers check fires from two signals, relocks even if one misses"
//             pipelineFlow, dark stage. The one tech credit (workers/youtube-gate/index.js)
//             lives here.
// b5 811-963  "parent passes shrank from twelve hours to sixty minutes"
//             ratioBars, dark stage; holds to the end, no fade.
//
// Persistent element (archetype 3, card deck): a pile of hour-cards (3H/6H/9H/12H?) that
// IS the story, not a footnote. b1: the four cards fly in and stack tight — the uncapped
// pass growing. b2: the stack fans loose, a dashed trailing line and a literal "?" on the
// last card show the parking-meter metaphor — no fixed stop. b3: the hard cap burns the
// pile — 6H/9H/12H? fly off-frame and the surviving card flips to a bright "60 MIN" cap,
// the pile shrinking in one cut. b4: two small signal chips ("presence", "heartbeat") dock
// onto the capped card and a padlock lands — the two-signal check. b5: the deck fans into
// its final grid — one struck-through "BEFORE · 12H" card beside a lit "NOW · 60 MIN" card,
// the clip's own labelled before/after result, holding to the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette, type Palette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b25.json";

const B1 = 15;
const B2 = 310;
const B3 = 420;
const B4 = 605;
const B5 = 811;
const END = 963;

const ACCENT = "#2FA3C7";
const STAGE = "#0F1B26";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Deck geometry — large enough to dominate the lower two-thirds of the frame,
// not a decorative strip (1280x720, effect graphics keep clear above y~470).
const DECK = { x: 40, y: 492, w: 1200, h: 208 };
const CARD_W = 150;
const CARD_H = 130;
const CARD_Y = DECK.y + 54;
const STACK_X0 = DECK.x + 40;

const HOUR_LABELS = ["3H", "6H", "9H", "12H?"];

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const beat = frame < B2 ? 1 : frame < B3 ? 2 : frame < B4 ? 3 : frame < B5 ? 4 : 5;

  // b1: cards arrive one by one and stack tight.
  const arriveAt = (i: number) => B1 + 20 + i * 45;
  // b2: the stack fans loose — gap grows from a tight pile to a spread row.
  const fanT = beat >= 2 ? tween(sec(frame, B2, fps), 0, 0.9, ease.power2Out) : 0;
  const gap = mix(fanT, 12, 180);
  // b3: the burn — everything but the survivor flies off-frame.
  const burnT = beat >= 3 ? tween(sec(frame, B3, fps), 0, 0.35, ease.power3In) : 0;
  // b5: the final fan into a two-card grid.
  const gridT = beat >= 5 ? tween(sec(frame, B5, fps), 0, 0.5, ease.power3InOut) : 0;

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
            borderRadius: 6,
            boxShadow: "7px 7px 0 rgba(0,0,0,0.5)",
          }}
        />
        <div style={{ position: "absolute", left: DECK.x + 24, top: DECK.y + 16, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>
          PARENT PASS · BOYTASKS
        </div>
      </Arrive>

      {/* b1-b4: the growing pile, then the burn down to one survivor */}
      {beat <= 4 &&
        HOUR_LABELS.map((label, i) => {
          const at = arriveAt(i);
          if (frame < at) return null;
          const survivor = i === 0;
          if (beat >= 3 && !survivor) {
            // b3: the three excess cards fly off-frame and vanish.
            const flee = mix(burnT, 0, 1);
            const x = STACK_X0 + i * (CARD_W + gap) + flee * 900;
            if (flee >= 0.98) return null;
            return (
              <div
                key={label}
                style={{
                  position: "absolute",
                  left: x,
                  top: CARD_Y,
                  width: CARD_W,
                  height: CARD_H,
                  background: P.chipBg,
                  border: `2px solid ${P.border}`,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 800,
                  color: P.muted,
                  opacity: 1 - flee,
                  transform: `scale(${1 - 0.5 * flee})`,
                }}
              >
                {label}
              </div>
            );
          }
          const x = STACK_X0 + i * (CARD_W + gap);
          const capped = beat >= 3 && survivor;
          const sc = punchScale(sec(frame, capped ? B3 : at, fps), 0);
          const dashed = beat === 2 && i === HOUR_LABELS.length - 1;
          return (
            <div
              key={label}
              style={{
                position: "absolute",
                left: x,
                top: CARD_Y,
                width: CARD_W,
                height: CARD_H,
                background: capped ? P.accentBg : P.card,
                border: `3px ${dashed ? "dashed" : "solid"} ${capped ? P.accent : P.border}`,
                borderRadius: 6,
                boxShadow: "6px 6px 0 rgba(0,0,0,0.4)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${sc})`,
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 800, color: capped ? P.accent : P.ink }}>{capped ? "60 MIN" : label}</div>
              {capped && <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: P.muted, marginTop: 4 }}>HARD CAP</div>}
            </div>
          );
        })}

      {/* b2: the unbounded trailing line — the parking meter with no stop in sight */}
      {beat === 2 && (
        <div
          style={{
            position: "absolute",
            left: STACK_X0 + (HOUR_LABELS.length - 1) * (CARD_W + gap) + CARD_W + 10,
            top: CARD_Y + CARD_H / 2 - 1,
            width: 120,
            height: 2,
            borderTop: `2px dashed ${P.danger}`,
            opacity: 0.7,
          }}
        />
      )}

      {/* b4: two signal chips dock onto the surviving capped card, then the lock lands */}
      {beat === 4 && (
        <>
          {["presence", "heartbeat"].map((sig, i) => {
            const at = B4 + 20 + i * 40;
            if (frame < at) return null;
            const sc = punchScale(sec(frame, at, fps), 0);
            return (
              <div
                key={sig}
                style={{
                  position: "absolute",
                  left: STACK_X0 + i * 96,
                  top: DECK.y + 14,
                  width: 84,
                  height: 30,
                  background: P.successBg,
                  border: `2px solid ${P.successEdge}`,
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: P.success,
                  transform: `scale(${sc})`,
                }}
              >
                {sig}
              </div>
            );
          })}
          {frame >= B4 + 110 && (
            <div style={{ position: "absolute", left: STACK_X0 + CARD_W - 18, top: CARD_Y - 16, fontSize: 22, transform: `scale(${punchScale(sec(frame, B4 + 110, fps), 0)})` }}>
              🔒
            </div>
          )}
        </>
      )}

      {/* b5: the deck's own result — before/after, the pile's final grid */}
      {beat === 5 && (
        <>
          <div
            style={{
              position: "absolute",
              left: DECK.x + 60,
              top: CARD_Y - mix(gridT, 0, 6),
              width: 280,
              height: CARD_H + 16,
              background: P.chipBg,
              border: `3px solid ${P.border}`,
              borderRadius: 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: mix(gridT, 0, 1),
              transform: `translateX(${mix(gridT, -60, 0)}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: P.muted }}>BEFORE</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: P.muted, textDecoration: "line-through" }}>12H</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: DECK.x + 420,
              top: CARD_Y - mix(gridT, 0, 6),
              width: 280,
              height: CARD_H + 16,
              background: P.accentBg,
              border: `3px solid ${P.accent}`,
              borderRadius: 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "7px 7px 0 rgba(0,0,0,0.4)",
              opacity: mix(gridT, 0, 1),
              transform: `translateX(${mix(gridT, 60, 0)}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: P.accent }}>NOW</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: P.accent }}>60 MIN</div>
          </div>
          {frame >= B5 + 60 && (
            <div style={{ position: "absolute", left: DECK.x + 760, top: CARD_Y + 20, fontSize: 56, fontWeight: 800, color: P.ink, transform: `scale(${punchScale(sec(frame, B5 + 60, fps), 0)})` }}>
              ×12
            </div>
          )}
        </>
      )}
    </div>
  );
};

/** Viewer-test requirement: name the product once, plainly, in beat 1. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 40, w: 600, h: 56 };
  return (
    <Arrive at={B1 + 2} kind="wipe" box={box} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 4,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: P.ink }}>BOYTASKS</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted }}>kids finish tasks to unlock YouTube</div>
      </div>
    </Arrive>
  );
};

/** b2-b5 filler: a top-left kicker+fact pulled only from that beat's own MotionInsert data —
 * the drawn effects (quoteMarker/handoffExplain/pipelineFlow/ratioBars) center their content
 * mid-frame, leaving the top rows empty above the deck. */
const TopLabelCard: React.FC<{ P: Palette; kicker: string; text: string }> = ({ P, kicker, text }) => (
  <div style={{ position: "absolute", left: 40, top: 40, width: 900, fontFamily }}>
    <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.accent }}>{kicker}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color: P.ink, marginTop: 8, lineHeight: 1.3 }}>{text}</div>
  </div>
);

const TopLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const box = { x: 40, y: 40, w: 900, h: 110 };
  if (cut(frame, B2, B3) === 1) {
    return (
      <Arrive at={B2 + 10} kind="rise" box={box}>
        <TopLabelCard P={P} kicker="OLD BEHAVIOR" text="No automatic end — a quick pass could quietly run 12 hours" />
      </Arrive>
    );
  }
  if (cut(frame, B3, B4) === 1) {
    return (
      <Arrive at={B3 + 10} kind="rise" box={box}>
        <TopLabelCard P={P} kicker="NEW CAP" text="Hard-caps at 60 minutes — burns instantly if the kid returns on camera" />
      </Arrive>
    );
  }
  if (cut(frame, B4, B5) === 1) {
    return (
      <Arrive at={B4 + 10} kind="rise" box={box}>
        <TopLabelCard P={P} kicker="RELOCK CHECK — workers/youtube-gate/index.js" text="Presence check + PC heartbeat — relock fires even if one signal misses it" />
      </Arrive>
    );
  }
  if (frame >= B5) {
    return (
      <Arrive at={B5 + 10} kind="rise" box={box}>
        <TopLabelCard P={P} kicker="RESULT" text="Parent pass duration: 12 hours shrank to 60 minutes" />
      </Arrive>
    );
  }
  return null;
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 - the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="copyCorrection"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "A quick pass ends quickly",
          right: "It could quietly run for up to 12 hours",
          label: "No automatic end",
        }}
      />
      <ProductPlate />

      {/* b2 - the metaphor, stays drawn */}
      <MotionInsert
        effect="quoteMarker"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          quote: "Like a parking meter that never expired after the car left.",
          highlight: "never expired",
          source: "The old behavior",
        }}
      />

      {/* b3 - the fix: a hard cap and an instant burn */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Runs up to 12 hours",
          to: "Hard-caps at 60 minutes",
          points: ["Burns instantly if the kid returns on camera", "No more unwatched runtime"],
        }}
      />

      {/* b4 - how the relock actually fires; the one tech credit lives on this frame */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Presence check", "PC heartbeat", "Cloudflare Worker checks both", "TV relocks"],
          result: "Relock fires even if one signal misses it",
          system: "workers/youtube-gate/index.js",
        }}
      />

      {/* b5 - the verdict, holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Parent pass duration",
          a: { label: "Before", value: 720 },
          b: { label: "Now", value: 60 },
          unit: "min",
        }}
      />

      <CardDeck />
      <TopLabel />
    </AbsoluteFill>
  );
};

export const FeatureParentPassExpiresEvenB25: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
