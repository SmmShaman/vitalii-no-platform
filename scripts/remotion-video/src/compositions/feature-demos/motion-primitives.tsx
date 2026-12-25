/**
 * motion-primitives — the digest's editorial motion inside a feature clip (2026-10-07).
 *
 * The daily digest got a motion grammar and 23 editorial effects on 2026-10-05
 * (components/effects/motion, skill digest-motion). The owner judged it "much
 * better" and asked for the same direction in the feature clips. This file is
 * the bridge, so a clip uses the SAME effects and the SAME grammar instead of
 * re-inventing fades per clip:
 *
 * - <MotionInsert> plays one digest effect for one voice beat. The effect is
 *   authored for a 1920×1080 stage; here it renders in a scaled 1920×1080 box
 *   and gets the beat length through MotionStageContext, so its own timeline
 *   (absolute-second beats, reading hold at the end) fits the beat window.
 *   It sits on a dark plate over whatever is behind it — usually the real
 *   product (<LiveBackdrop>), the way the digest puts effects over the photo.
 *   `area` (2026-12-24): when a panel owns part of the frame for the whole clip
 *   (archetype 6 sidebar), pass the free rectangle. The effect then lays itself
 *   out inside it instead of centring on the full frame UNDER the panel, which
 *   cut the words of j57, b57 and b112. tools/check-motion.cjs enforces it.
 * - <LiveBackdrop> is a recording from shots/<id>.json, full-bleed, as the
 *   evidence layer under an effect.
 * - <Arrive> moves the clip's own bright pieces by the grammar: punch+settle,
 *   left→right wipe or a short rise — never a 9-frame opacity fade.
 * - cut(frame, start, next) is the beat visibility rule: on from the beat's
 *   first frame, off at the next beat's first frame. No exit fade.
 *
 * Effect data comes only from the feature row (problem / solution / result,
 * commits). The skill feature-motion (scripts/remotion-video/skills) says which
 * effect a sentence gets.
 */
import React from "react";
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EFFECTS, type MotionEffectType } from "../../components/effects/motion";
import {
  MotionStageContext,
  setMotionLocale,
  punchScale,
  tween,
  ease,
  mix,
} from "../../components/effects/motion/grammar";
import { LiveShot, type ShotsFile } from "./live-primitives";

const STAGE_W = 1920;
const STAGE_H = 1080;
/** Owner rule from the digest: white text never sits bare on a picture. */
export const PLATE = 0.66;

/** The part of the 1280×720 frame an effect or a backdrop may use. */
export type Area = { x: number; y: number; w: number; h: number };

/** Beat visibility: 1 inside [start, next), else 0 — the cut to the next beat is the exit. */
export const cut = (frame: number, start: number, next: number) => (frame >= start && frame < next ? 1 : 0);

export const MotionInsert: React.FC<{
  effect: MotionEffectType;
  data: Record<string, unknown>;
  /** first frame of the beat */
  from: number;
  /** frames until the next beat starts (the effect holds through the gap) */
  dur: number;
  accent: string;
  /** dark plate over the backdrop, 0..1 */
  plate?: number;
  /** solid colour under the plate when nothing is behind the insert */
  base?: string;
  images?: string[];
  /** free rectangle beside a persistent panel; default = the whole frame */
  area?: Area;
  /** <1 shrinks the effect to fit a narrow `area` (cardCounter and funnelAbsorption need ~1700 / ~1520 stage px) */
  zoom?: number;
  /**
   * Seconds the effect may take to land its last element, and its own natural build
   * time. The effect is sped up, or slowed to at most 0.55×, to land exactly then, so it
   * keeps building through a long beat instead of freezing after three seconds.
   * Without it the effect runs on its own clock (all clips before 2026-12-25).
   */
  land?: { at: number; build: number };
}> = ({ effect, data, from, dur, accent, plate = PLATE, base, images, area, zoom = 1, land }) => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const entry = MOTION_EFFECTS[effect];
  // A feature clip is written by hand: missing data is a bug, not a quiet skip.
  if (!entry.hasData(data)) throw new Error(`MotionInsert: "${effect}" got no usable data`);
  // Feature clips are English; the digest's own host keeps "nb-NO".
  setMotionLocale("en-US");
  const s = (width / STAGE_W) * zoom;
  // Same scale as full frame (text keeps its size), smaller stage: every effect
  // lays itself out from the stage size it is told.
  const box = area ?? { x: 0, y: 0, w: width, h: height };
  const stageW = Math.round(box.w / s);
  const stageH = Math.round(box.h / s);
  const Component = entry.Component;
  // `pace` inside the effect only ever speeds up (its hold is 1.2 s); slower is a frozen, remapped frame.
  const stageDur = land ? Math.min(dur, Math.round((land.at + 1.2) * fps)) : dur;
  const slow = land ? Math.min(1, Math.max(0.55, land.build / land.at)) : 1;
  const inner = <Component data={data} accentColor={accent} images={images} />;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", background: base }}>
        <AbsoluteFill style={{ background: `rgba(8,8,8,${plate})` }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: stageW,
            height: stageH,
            transform: `scale(${s})`,
            transformOrigin: "0 0",
          }}
        >
          <MotionStageContext.Provider value={{ width: stageW, height: stageH, durationInFrames: stageDur }}>
            {slow < 1 ? <Freeze frame={Math.max(0, frame - from) * slow}>{inner}</Freeze> : inner}
          </MotionStageContext.Provider>
        </div>
      </div>
    </Sequence>
  );
};

/**
 * A recording from shots/<id>.json filling the whole 1280×720 frame (cover fit),
 * with a slow push-in — the evidence layer under a MotionInsert.
 */
export const LiveBackdrop: React.FC<{
  file: ShotsFile;
  shot: string;
  from: number;
  hold: number;
  /** extra push-in over the recording, 0..0.15 */
  push?: number;
  focus?: { x: number; y: number };
  /** free rectangle beside a persistent panel; default = the whole frame */
  area?: Area;
}> = ({ file, shot, from, hold, push = 0.06, focus = { x: 0.5, y: 0.35 }, area }) => {
  const { width, height } = useVideoConfig();
  const recW = Math.floor((file.viewport.width * file.dsf) / 2) * 2;
  const recH = Math.floor((file.viewport.height * file.dsf) / 2) * 2;
  // LiveShot scales the recording to the window width; cover the height too.
  const box = area ?? { x: 0, y: 0, w: width, h: height };
  const cover = Math.max(1, box.h / recH / (box.w / recW));
  return (
    <LiveShot
      file={file}
      shot={shot}
      from={from}
      hold={hold}
      zoom={(t) => cover * (1 + push * t)}
      focus={focus}
      opacity={1}
      win={{ x: box.x, y: box.y - 42, w: box.w, h: box.h + 42 }}
    />
  );
};

/**
 * The grammar for the clip's own pieces. `box` is where the child sits in the
 * 1280×720 frame (needed for the wipe and the punch origin).
 * - punch: 67 % → 103.5 % expo.out, settles to 100 % (the hero object)
 * - wipe: left→right clip reveal (text, labels)
 * - rise: 18 px up with power3.out (secondary pieces)
 */
export const Arrive: React.FC<{
  at: number;
  kind?: "punch" | "wipe" | "rise";
  box: { x: number; y: number; w: number; h: number };
  dur?: number;
  children: React.ReactNode;
}> = ({ at, kind = "rise", box, dur, children }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (frame < at) return null;
  const t = (frame - at) / fps;
  let style: React.CSSProperties = {};
  if (kind === "punch") {
    const sc = punchScale(t, 0);
    style = {
      transform: `scale(${sc})`,
      transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px`,
      opacity: tween(t, 0, 0.08, ease.linear),
    };
  } else if (kind === "wipe") {
    const p = tween(t, 0, dur ?? 0.35, ease.power3Out);
    const right = width - (box.x + box.w * p);
    style = { clipPath: `inset(${box.y}px ${right}px ${height - (box.y + box.h)}px ${box.x}px)` };
  } else {
    const p = tween(t, 0, dur ?? 0.3, ease.power3Out);
    style = { transform: `translateY(${mix(p, 18, 0)}px)`, opacity: p };
  }
  return <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>;
};
