// FeatureMathStoryProblemsStoppedB124 — feature b124 — 1280x720, 963 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per spoken sentence, chosen by what changes on screen, staged
// over the real product as evidence; one owner of the frame; a reading hold at the
// end of every beat; cuts, not fades.
//
// Beat → effect (data only from the feature row, meta-b124.json and mathRepair.js):
// b1 15-272   "fixed hero: Emil, Jonas, Ola, Filip — even for a kid named Tymur"
//             copyCorrection over the feature's own page (backdrop). The ribbon wipes
//             in: five plain grey story-card ticks, each tagged with a wrong name.
// b2 272-445  "a Cloudflare Workers function already knew whose card it was, it just
//             never said so" — quoteMarker, carrying the clip's one tech-credibility
//             line (React · workers/shared/mathRepair.js) as its source attribution,
//             over the page. A small cloud badge lands quietly on each tick — it knows,
//             it just hasn't spoken yet.
// b3 445-618  "now the story text pulls the child's own name, spelled the classroom way"
//             pipelineFlow (heroFor()), over the features hub. Each tick flips to its
//             real name with a green check, one by one.
// b4 618-736  "the numbers underneath never move, only the name does"
//             keywordCaption: "fixed" → "name", over the hub. A small unchanged-digits
//             chip punches in beside the ribbon label.
// b5 736-963  "200 test runs confirm it, the right kid's name every time, zero changed
//             maths" — cardCounter, drawn only — no page/hub as the last beat (gate).
//             The ribbon resolves into a single "200/200" stamp that holds at full
//             brightness to the end.
//
// Persistent element: the timeline ribbon lower third (archetype 1), b1 through b5.
// A small product-line plate ("BOYTASKS — Math Practice") sits in the ribbon label
// from b1 onward, so a viewer with no sound still knows whose tool this is.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b124.json";

const B1 = 15;
const B2 = 272;
const B3 = 445;
const B4 = 618;
const B5 = 736;
const END = 963;

/** Accent tuned for the dark stage (sand's #B4531F is too dark on a plate). */
const ACCENT = "#F08A4B";
const STAGE = "#201A12";

// Timeline ribbon geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LABEL_X = LT.x + 22;
const TICKS_X = 268;
const TICK_GAP = 170;
const TICK_COUNT = 5;
const WRONG_NAMES = ["Emil", "Jonas", "Ola", "Filip", "Emil"];
const RIGHT_NAMES = ["Tymur", "Artemii", "Solomiya", "Nazarii", "Tymur"];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const ticksIn = tween(sec(frame, B1 + 10, fps), 0, 0.5, ease.power3Out);
  const resolved = frame >= B5 + 70;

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
        <div style={{ position: "absolute", left: LABEL_X, top: LT.y + 14, width: 190 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>STORY CARDS</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.25 }}>
            BOYTASKS
            <br />
            Math Practice
          </div>
        </div>
        <div style={{ position: "absolute", left: TICKS_X - 20, top: LT.y + 42, width: 940, height: 2, background: P.border }} />
      </Arrive>

      {/* b1 — five plain story-card ticks, each tagged with a wrong fixed name, wiping in */}
      {Array.from({ length: TICK_COUNT }).map((_, i) => {
        const shown = Math.floor(ticksIn * (TICK_COUNT + 1));
        if (i >= shown) return null;
        const x = TICKS_X + i * TICK_GAP;
        const fixedAt = B3 + 20 + i * 18;
        const fixed = frame >= fixedAt;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 44,
              top: LT.y + 14,
              width: 88,
              height: 58,
              borderRadius: 4,
              background: fixed ? P.successBg : P.card,
              border: `2px solid ${fixed ? P.successEdge : P.border}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              transform: `scale(${fixed ? punchScale(sec(frame, fixedAt, fps), 0) : 1})`,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: fixed ? P.success : P.muted }}>
              {fixed ? RIGHT_NAMES[i] : WRONG_NAMES[i]}
            </div>
            {fixed ? (
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={P.success} strokeWidth={4} strokeLinecap="square">
                <path d="M4 13L10 19L20 6" />
              </svg>
            ) : (
              <div style={{ display: "flex", gap: 2 }}>
                <div style={{ width: 16, height: 3, background: P.border }} />
                <div style={{ width: 10, height: 3, background: P.border }} />
              </div>
            )}
          </div>
        );
      })}

      {/* b2 — a small cloud badge lands on each tick, quietly: it already knows, it just hasn't said so */}
      {frame >= B2 &&
        Array.from({ length: TICK_COUNT }).map((_, i) => {
          const at = B2 + 10 + i * 16;
          if (frame < at) return null;
          const fixedAt = B3 + 20 + i * 18;
          if (frame >= fixedAt) return null;
          const x = TICKS_X + i * TICK_GAP;
          return (
            <svg
              key={i}
              width={20}
              height={20}
              viewBox="0 0 24 24"
              style={{
                position: "absolute",
                left: x + 18,
                top: LT.y + 8,
                transform: `scale(${punchScale(sec(frame, at, fps), 0)})`,
              }}
              fill={P.accent}
            >
              <path d="M18 10.5c-.3-2.6-2.5-4.5-5.2-4.5-2 0-3.8 1.2-4.6 3C5.8 9.4 4 11.2 4 13.5 4 15.9 6 18 8.5 18h9c2 0 3.5-1.6 3.5-3.5 0-1.9-1.4-3.4-3.3-3.6z" />
            </svg>
          );
        })}

      {/* b4 — a small unchanged-digits chip beside the label */}
      {frame >= B4 + 20 && !resolved && (
        <div
          style={{
            position: "absolute",
            left: LABEL_X,
            top: LT.y + 64,
            padding: "4px 10px",
            borderRadius: 4,
            background: P.noteBg,
            border: `2px solid ${P.noteBorder}`,
            fontSize: 12,
            fontWeight: 700,
            color: P.ink,
            transform: `scale(${punchScale(sec(frame, B4 + 20, fps), 0)})`,
          }}
        >
          digits unchanged
        </div>
      )}

      {/* b5 — the ribbon resolves into one stamp, held at full brightness to the end */}
      {resolved && (
        <div
          style={{
            position: "absolute",
            left: TICKS_X - 20,
            top: LT.y + 18,
            width: 700,
            height: 50,
            borderRadius: 4,
            background: P.success,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: 0.4,
            transform: `scale(${punchScale(sec(frame, B5 + 70, fps), 0)})`,
          }}
        >
          200 / 200 — RIGHT NAME, EVERY TIME
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: a fixed hero name on every card */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="copyCorrection"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          wrong: "A fixed hero: Emil, Jonas, Ola, Filip",
          right: "Tymur — the real kid reading it",
          label: "Story hero",
        }}
      />

      {/* b2 — the backend already knew, it just never said so */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.6 }} />
      )}
      <MotionInsert
        effect="quoteMarker"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          quote: "A Cloudflare Workers function already knew whose card it was.",
          highlight: "already knew",
          source: "React · workers/shared/mathRepair.js",
        }}
      />

      {/* b3 — the fix: the story text now pulls the child's own name */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Read child's first name", "Look up classroom spelling", "Insert into story text"],
          result: "Right name, every card",
          system: "heroFor()",
        }}
      />

      {/* b4 — the numbers never move, only the name does */}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="hub" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.4 }} />
      )}
      <MotionInsert
        effect="keywordCaption"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Numbers stay fixed.",
          line2: "Only the name moves.",
          keywords: ["fixed", "name"],
        }}
      />

      {/* b5 — the result, drawn only (gate: last beat is never the feature page/hub), holds to the end */}
      <MotionInsert
        effect="cardCounter"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          cards: [
            { label: "Test runs", value: 200 },
            { label: "Placeholder leaks", value: 0 },
            { label: "Maths changed", value: 0 },
          ],
          unit: "",
          totalLabel: "Confirmed",
          countLabel: "checks",
          summary: "200 runs. Right name every time. Zero changed maths.",
        }}
      />
      {/* CardCounter centers its sheet vertically, leaving the top ~170px of the
          1280x720 canvas bare; a verbatim-narration headline (own beat's
          spoken line) fills it instead of empty stage (Wave C fill fix). */}
      {frame >= B5 && (
        <Arrive at={B5 + 6} kind="rise" box={{ x: 80, y: 50, w: 1120, h: 80 }}>
          <div
            style={{
              position: "absolute",
              left: 80,
              top: 50,
              width: 1120,
              fontFamily,
              fontSize: 26,
              fontWeight: 800,
              color: "#F3E9DB",
              textAlign: "center",
              lineHeight: 1.3,
            }}
          >
            200 test runs confirm it — the right kid's name every time, zero change to the maths
          </div>
        </Arrive>
      )}

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureMathStoryProblemsStoppedB124: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
