/**
 * FeatureSplitWordLearnWordB27 — feature b27 — 1280x720, 966 frames @ 30fps, VOICE-SYNCED.
 * archetype 3 card-deck, mood mint. Motion direction v2 (feature-motion skill).
 *
 * Voice-synced beat table (narration windows, do not shift):
 *  b1  15–202   problem: same six tired answers, guessed without reading the sentence
 *  b2  202–340  problem: true/false was gamed too — the first line was always correct
 *  b3  340–558  fix: a new exercise splits a compound word (fotballbane) where a child taps
 *  b4  558–718  fix: a Cloudflare Worker rewrites every wrong answer to actually fit
 *  b5  718–966  result: a real way to practice compounds, live now for grades 3 and 5 — holds, no fade
 *
 * Beat → effect (data only from the feature row, no invented numbers):
 *  b1 funnelAbsorption over hub backdrop  — the six-answer habit, stated plainly
 *  b2 copyCorrection   over hub backdrop (same continuous shot as b1)
 *  b3 drawn (CardDeck fan)   over page backdrop — the archetype's own core visual
 *  b4 handoffExplain   over page backdrop (same continuous shot as b3)
 *  b5 drawn (LogWindow)      — the result, never the feature page or the hub
 *
 * Persistent element: the CardDeck lower third (archetype 3) — a 6-card pile labelled
 * "SAME" (the tired, repeated answer pool) SHRINKS via scale at the b3 hand-off while three
 * real pieces of the split word ("FOT" / "BALL" / "BANE") punch into a fanned-out grid; each
 * gains a small checkmark at the b4 hand-off (the Worker fix lands); a fourth card ("GR 3+5")
 * completes the fan at b5. The pile shrinks rather than slides so no card text is ever cropped
 * at the frame edge. Product name plate ("Boytasks") sits above the pile from b1 onward.
 * Single tech name in the whole clip: Cloudflare Worker (b4 handoffExplain point only).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b27.json";

const B1 = 15;
const B2 = 202;
const B3 = 340;
const B4 = 558;
const B5 = 718;
const END = 966;

const ACCENT = "#3FA796";
const STAGE = "#0E1C18";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const PILE_X = 110;
const PILE_Y = LT.y + 10;
const CARD_W = 64;
const CARD_H = 72;
const FAN_Y = LT.y + 10;
const FAN_X = [230, 360, 490, 620];
const FAN_LABELS = ["FOT", "BALL", "BANE", "GR 3+5"];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const PileCard: React.FC<{ offset: number; scale: number; tone: string; toneBg: string; toneEdge: string }> = ({
  offset,
  scale,
  tone,
  toneBg,
  toneEdge,
}) => (
  <div
    style={{
      position: "absolute",
      left: PILE_X - CARD_W / 2 + offset * 7,
      top: PILE_Y - offset * 5,
      width: CARD_W,
      height: CARD_H,
      transform: `rotate(${(offset - 2.5) * 6}deg) scale(${scale})`,
      transformOrigin: "center center",
      background: toneBg,
      border: `2px solid ${toneEdge}`,
      borderRadius: 6,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 11,
      fontWeight: 800,
      letterSpacing: 0.5,
      color: tone,
      boxShadow: "4px 4px 0 rgba(0,0,0,0.35)",
    }}
  >
    SAME
  </div>
);

const FanCard: React.FC<{ x: number; label: string; checked: boolean; tone: string; toneBg: string; toneEdge: string; scale: number }> = ({
  x,
  label,
  checked,
  tone,
  toneBg,
  toneEdge,
  scale,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - CARD_W / 2,
      top: FAN_Y,
      width: CARD_W,
      height: CARD_H,
      transform: `scale(${scale})`,
      transformOrigin: "center center",
      background: toneBg,
      border: `2px solid ${toneEdge}`,
      borderRadius: 6,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: 0.4,
      color: tone,
      boxShadow: "4px 4px 0 rgba(0,0,0,0.35)",
    }}
  >
    {label}
    {checked && (
      <span style={{ position: "absolute", right: -6, top: -6, fontSize: 14, color: tone }}>✓</span>
    )}
  </div>
);

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3 hand-off: the pile shrinks away while the fan punches in.
  const hand = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const pileScale = mix(hand, 1, 0);
  const isFanned = frame >= B3 + 30;

  // b4 hand-off: the three split pieces gain a checkmark (the Worker fix lands).
  const checked = frame >= B4 + 20;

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
            border: `2px solid ${P.border}`,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        />
        <div style={{ position: "absolute", left: LT.x + 18, top: LT.y - 26, fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>
          BOYTASKS
        </div>
      </Arrive>

      {/* b1–b3: the pile of repeated "SAME" answers, shrinking away at the hand-off */}
      {pileScale > 0.02 && (
        <Arrive at={B1 + 30} kind="wipe" box={{ x: PILE_X - 50, y: PILE_Y - 40, w: 110, h: 110 }} dur={0.5}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <PileCard key={i} offset={i} scale={pileScale} tone={P.danger} toneBg={P.dangerBg} toneEdge={P.dangerEdge} />
          ))}
        </Arrive>
      )}

      {/* b3: the real split pieces punch into a fanned grid */}
      {isFanned &&
        FAN_X.slice(0, 3).map((x, i) => {
          const s = punchScale(sec(frame, B3 + 30 + i * 6, fps), 0);
          return (
            <FanCard
              key={i}
              x={x}
              label={FAN_LABELS[i]}
              checked={checked}
              tone={P.success}
              toneBg={P.successBg}
              toneEdge={P.successEdge}
              scale={s}
            />
          );
        })}

      {/* b5: the fourth card completes the fan */}
      {frame >= B5 + 40 && (
        <FanCard
          x={FAN_X[3]}
          label={FAN_LABELS[3]}
          checked={false}
          tone={P.accent}
          toneBg={P.accentBg}
          toneEdge={P.accentEdge}
          scale={punchScale(sec(frame, B5 + 40, fps), 0)}
        />
      )}
    </div>
  );
};

const RESULT_LINES: LogLine[] = [
  { text: "loading CompoundSubject exercise...", tone: "muted" },
  { text: "fotballbane -> tap to split", tone: "ink" },
  { text: "fot | ball | bane", tone: "success" },
  { text: "scored with the existing exercise as one result", tone: "ink" },
  { text: "Cloudflare Worker rewrites each wrong answer", tone: "success" },
  { text: "same semantic family, one deciding clue stays", tone: "ink" },
  { text: "result: live now for grades 3 and 5", tone: "success" },
];

const ResultHeader: React.FC = () => {
  const P = usePalette();
  return (
    <div style={{ position: "absolute", left: 60, top: 70, width: 1160 }}>
      <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>RESULT</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, marginTop: 6, lineHeight: 1.3, maxWidth: 1000 }}>
        A real way to practice compound words — no more guessing from habit.
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1+b2 — one continuous recording of the hub (generic context); hold spans both beats */}
      {cut(frame, B1, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B3 - B1} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.6}
        data={{
          inputs: ["Same six verbs", "Same old answers", "Guess, don't read"],
          result: "Right by habit, not by reading",
        }}
      />

      {/* b2 — the problem: true/false was gamed too (same hub shot continues under it) */}
      <MotionInsert
        effect="copyCorrection"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.6}
        data={{
          wrong: "First line was always true",
          right: "True or false, fairly mixed",
        }}
      />

      {/* b3+b4 — the fix, over ONE continuous recording of the feature's own page */}
      {frame >= B3 && frame < B5 && <LiveBackdrop file={shotsFile} shot="page" from={B3} hold={B5 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Same filler word pool",
          to: "Matches the sentence's family",
          points: ["Cloudflare Worker rewrites it", "One deciding clue stays"],
        }}
      />

      {/* b5 — the result, drawn: never the feature page or the hub again, holds to the end */}
      {frame >= B5 && (
        <>
          <ResultHeader />
          <LogWindow lines={RESULT_LINES} title="norwegian-practice" from={B5 + 10} every={14} opacity={1} />
        </>
      )}

      <CardDeck />
    </AbsoluteFill>
  );
};

export const FeatureSplitWordLearnWordB27: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
