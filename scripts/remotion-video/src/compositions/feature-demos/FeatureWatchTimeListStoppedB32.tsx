// FeatureWatchTimeListStoppedB32 — feature b32 — 1280x720, 954 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Boytasks admin panel: the watch-time list used to show every child a running
// countdown, even kids marked away and kids who hadn't finished their tasks yet.
// A parent glancing at it saw "120 minutes" next to a kid who could not press
// play. One persistent element — a hero number, bottom-left, archetype 7 —
// carries the misleading figure down to the honest one across all five beats.
//
// Beat → effect (data only from the feature row, meta-b32.json and the real
// child keys from the same product, feature b31):
// b1 15-182   "every child a countdown — even kids who weren't home"
//             statusFocus over the feature's own page: before-claims, both false.
// b2 182-351  "'120 minutes' next to a kid who couldn't press play"
//             quoteMarker over the features hub — the misleading number, quoted.
// b3 351-508  "an away child drops off the list entirely"
//             copyCorrection, drawn plate: frozen countdown → removed row.
// b4 508-694  "checked against real task progress in React before any clock"
//             pipelineFlow over the feature's own page; the one tech name,
//             React, sits on the pipeline's system label.
// b5 694-954  "tasks first instead of a countdown — right up until task four"
//             drawn result: a worker-log window revealing the real check,
//             holds to the end on 4/4.
//
// Persistent element: the hero number, bottom-left (x:40,y:360,w:580,h:330),
// archetype 7 — a single huge figure (fontSize 220) that owns the frame while
// each beat's effect plays as evidence behind it. Numeric arc: 120 -> 120 ->
// 0 -> 2/4 -> 4/4 (the real "task four" from the narration).
//
// Only two verified URLs used for recordings (never the admin panel):
//   page  vitalii.no/features/the-watch-time-list-stopped-lying-...-b32
//   page2 same URL, scrolled further (b4)
//   hub   vitalii.no/features
// b3 and b5 are drawn — no recording, no feature page or hub in the last beat.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b32.json";

const B1 = 15;
const B2 = 182;
const B3 = 351;
const B4 = 508;
const B5 = 694;
const END = 954;

/** Accent tuned for the dark stage — violet's own accent reads better lifted. */
const ACCENT = "#B39DFF";
const STAGE = "#170F2B";

const HERO = { x: 40, y: 360, w: 580, h: 330 };

const HeroNumber: React.FC<{
  value: string;
  unit?: string;
  label: string;
  tone: "danger" | "success" | "amber";
  start: number;
  /** shrinks the box toward its bottom-left corner — only for a beat whose
   * evidence layer has content running up into the hero box's top edge. */
  boxScale?: number;
}> = ({ value, unit, label, tone, start, boxScale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const scale = (frame < start ? 0.67 : punchScale((frame - start) / fps, 0)) * boxScale;
  const color = tone === "danger" ? P.danger : tone === "success" ? P.success : P.amber;
  return (
    <div
      style={{
        position: "absolute",
        left: HERO.x,
        top: HERO.y,
        width: HERO.w,
        height: HERO.h,
        background: P.card,
        borderRadius: 10,
        border: `3px solid ${P.border}`,
        boxShadow: "12px 12px 0 rgba(0,0,0,0.55)",
        transform: `scale(${scale})`,
        transformOrigin: "left bottom",
        fontFamily,
        padding: "26px 30px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontSize: 220,
          lineHeight: 1,
          fontWeight: 800,
          letterSpacing: -6,
          color,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
        {unit ? <span style={{ fontSize: 220 * 0.2, marginLeft: 8 }}>{unit}</span> : null}
      </div>
      <div style={{ marginTop: 14, fontSize: 22, fontWeight: 700, letterSpacing: 1.4, color: P.muted }}>{label}</div>
    </div>
  );
};

const PANEL = { x: 60, y: 70, w: 520 };

/** Composition-local — the actual "watch-time list" named in the feature's own
 * title, never drawn as a list anywhere else in the clip; reuses facts already
 * established in LOG_LINES / the per-child data for this same feature. Fixed
 * top-left slot, clear of the hero box (starts y:360) and the b5 LogWindow
 * (starts x:620). */
const ListPanel: React.FC<{
  heading: string;
  rows: { name: string; note: string; tone: "muted" | "amber" | "success" }[];
  footer?: string;
  start: number;
}> = ({ heading, rows, footer, start }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < start) return null;
  const toneColor = (tone: "muted" | "amber" | "success") =>
    tone === "muted" ? P.muted : tone === "amber" ? P.amber : P.success;
  return (
    <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, fontFamily }}>
      <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.8, color: P.muted }}>{heading}</div>
      {rows.map((r, i) => {
        const at = start + 10 + i * 12;
        return (
          <div
            key={r.name}
            style={{ marginTop: 10, opacity: frame >= at ? 1 : 0, fontSize: 17, fontWeight: 700, color: P.ink }}
          >
            <span style={{ color: toneColor(r.tone) }}>{r.name}</span> — {r.note}
          </div>
        );
      })}
      {footer && (
        <div
          style={{
            marginTop: 16,
            opacity: frame >= start + 10 + rows.length * 12 + 6 ? 1 : 0,
            fontSize: 15,
            fontWeight: 700,
            color: P.success,
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};

/** One-line product plate — names the actual product once, top-left, clear of
 * statusFocus (centered) and the hero box (starts y:360). b1 only, so the
 * viewer knows what app this is before any claim lands. */
const ProductPlate: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < start) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 24,
        fontFamily,
        fontSize: 16,
        fontWeight: 700,
        color: P.muted,
        letterSpacing: 0.4,
      }}
    >
      Boytasks — screen-time &amp; task gate for 3 kids, on Cloudflare Workers
    </div>
  );
};

// No runtime log on the VPS for this product — these lines are plain-English
// paraphrases of the feature row's own problem/solution/result text, never
// an invented console trace.
const LOG_LINES: LogLine[] = [
  { text: "before: every kid got a countdown", tone: "danger" },
  { text: "even ones away all day", tone: "danger" },
  { text: "'120 min' shown, kid can't press play", tone: "danger" },
  { text: "fix: filter the list by active flag", tone: "accent" },
  { text: "away child: dropped from the list", tone: "success" },
  { text: "unfinished: 'tasks first' + live count", tone: "accent" },
  { text: "countdown list: real, running clocks only", tone: "success" },
  { text: "tasks first — right up until task four", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: every child gets a countdown, even an away one */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      {cut(frame, B1, B2) === 1 && <ProductPlate start={B1 + 6} />}
      <MotionInsert
        effect="statusFocus"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          title: "Before: watch-time list",
          claims: [
            { text: "Away child still shown a countdown?", verdict: "yes" },
            { text: "Clock actually running for them?", verdict: "no" },
          ],
        }}
      />
      {cut(frame, B1, B2) === 1 && (
        <HeroNumber value="120" unit="min" label="shown to a child who's AWAY" tone="danger" start={B1 + 10} />
      )}

      {/* b2 — the misleading number a parent actually sees */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="quoteMarker"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          quote: "120 minutes left — next to a kid who can't press play.",
          source: "admin panel, before the fix",
          highlight: "120 minutes",
        }}
      />
      {cut(frame, B2, B3) === 1 && (
        <HeroNumber value="120" unit="min" label="...but can't press play" tone="danger" start={B2 + 10} />
      )}

      {/* b3 — the fix: away child drops off the list entirely (drawn, no backdrop) */}
      <MotionInsert
        effect="copyCorrection"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          wrong: "Countdown frozen at 120, away child still on the list",
          right: "Away child dropped from the list entirely",
          label: "Active-flag filter",
        }}
      />
      {cut(frame, B3, B4) === 1 && (
        <HeroNumber
          value="0"
          label="away kids left on the list"
          tone="success"
          start={B3 + 10}
          boxScale={0.76}
        />
      )}

      {/* b4 — the remaining names, checked against real task progress in React */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Active flag check", "Task progress check", "Countdown render"],
          result: "Clock earned, not assumed",
          system: "React (admin panel)",
        }}
      />
      {cut(frame, B4, B5) === 1 && (
        <HeroNumber value="2/4" unit="tasks" label="checked before any clock renders" tone="amber" start={B4 + 10} />
      )}
      {cut(frame, B4, B5) === 1 && (
        <ListPanel
          heading="CHECKED AGAINST TASK PROGRESS"
          rows={[
            { name: "artemii", note: "away — dropped from list", tone: "muted" },
            { name: "tymur", note: "active — 4/4, clock running", tone: "success" },
            { name: "egor", note: "active — 2/4, tasks first", tone: "amber" },
          ]}
          footer="React checks each name before any clock"
          start={B4 + 16}
        />
      )}

      {/* b5 — the result: an honest "tasks first" label, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={LOG_LINES}
          title="boytasks — watch-time list"
          from={B5 + 20}
          every={26}
          opacity={1}
          win={{ x: 620, y: 60, w: 600, h: 300 }}
          fontSize={21}
        />
      )}
      {frame >= B5 && (
        <HeroNumber value="4/4" unit="tasks" label="tasks first -> clock unlocks" tone="success" start={B5 + 20} />
      )}
      {frame >= B5 && (
        <ListPanel
          heading="WATCH-TIME LIST — NOW"
          rows={[
            { name: "tymur", note: "4/4 tasks — clock running", tone: "success" },
            { name: "egor", note: "4/4 tasks — clock unlocked", tone: "success" },
          ]}
          footer="Away child: no longer appears at all"
          start={B5 + 20}
        />
      )}
    </AbsoluteFill>
  );
};

export const FeatureWatchTimeListStoppedB32: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
