// FeatureOneButtonRecon — feature j69 — 1280x720, 999 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per beat, over the real product as evidence where it fits,
// one owner of the frame, a reading hold at the end of every beat, cuts not fades.
//
// Beat → effect:
// b1 15-238   "one tap... a second, separate file for the same decision" — pipelineFlow,
//             over the feature's own page. The timeline ribbon opens with 2 nodes.
// b2 238-394  "like signing a form twice... not stapled" — pure metaphor, keywordCaption,
//             drawn only (no real product — nothing on the page shows this feeling).
// b3 394-615  "scouting a never-seen job site costs ~7,000,000 tokens" — cornerTags,
//             over the repo's commit history.
// b4 615-818  "Node.js poller trusts that one tap... pulls from the full pool" — the one
//             tech name in the clip. handoffExplain, over the repo's Actions runs.
//             The ribbon's 2 nodes collapse into 1.
// b5 818-999  "two separate approvals... became one button press" — ratioBars 2 vs 1;
//             holds to the end, no fade.
//
// Persistent element (archetype 1): a timeline ribbon in the bottom band (y>=600) —
// two connected steps ("Tap job card" / "Create unlock file") that collapse into one
// step at the b4 fix, dramatizing the result without repeating a frozen frame.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import shotsFile from "./shots/j69.json";

const B1 = 15;
const B2 = 238;
const B3 = 394;
const B4 = 615;
const B5 = 818;
const END = 999;

const ACCENT = "#8B6CE8";
const STAGE = "#140F1F";

const Node: React.FC<{ x: number; label: string; done: boolean; color: string }> = ({ x, label, done, color }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 0,
      width: 300,
      textAlign: "center",
    }}
  >
    <div
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        margin: "0 auto 8px",
        background: done ? color : "transparent",
        border: `3px solid ${color}`,
      }}
    />
    <div style={{ fontSize: 18, fontWeight: 700, color: "#EDE7FB" }}>{label}</div>
  </div>
);

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const collapsed = frame >= B4;

  return (
    <div style={{ position: "absolute", left: 0, top: 616, width: 1280, height: 90, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 10,
          width: collapsed ? 0 : 440,
          height: 3,
          background: P.accent,
          opacity: collapsed ? 0 : 1,
        }}
      />
      {collapsed ? (
        <Arrive at={B4 + 2} kind="punch" box={{ x: 390, y: 0, w: 300, h: 90 }} dur={0.4}>
          <Node x={390} label="Tap job card ✓" done color={P.success} />
        </Arrive>
      ) : (
        <>
          <Node x={140} label="Tap job card" done color={P.accent} />
          <Node x={640} label="Create unlock file" done={frame >= B2} color={frame >= B2 ? P.danger : P.muted} />
        </>
      )}
    </div>
  );
};

const Plate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <Arrive at={B1 + 2} kind="rise" box={{ x: 36, y: 30, w: 320, h: 40 }}>
      <div style={{ position: "absolute", left: 36, top: 30, width: 320 }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: "#C4B5FD" }}>JOBBOT NORWAY</div>
        <div style={{ fontSize: 13, color: "#A094C2", marginTop: 2 }}>my own job-search system</div>
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — one tap vs a second, separate file, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.5}
        data={{
          steps: ["Tap the job card", "Create unlock file (manual)"],
          result: "Two separate files, one decision",
        }}
      />

      {/* b2 — pure metaphor, drawn only, no real product underneath */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          line1: "Signing a form twice",
          line2: "because the second page wasn't stapled to the first",
          keywords: ["signing twice", "not stapled"],
        }}
      />

      {/* b3 — the cost that gated new platforms, over the repo's commit history */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="commits" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="cornerTags"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.5}
        data={{
          statement: "Recon on a never-seen job site: ~7,000,000 tokens",
          tags: ["Never-seen job site", "One-time scan", "Gated behind a manual file", "New platforms waited"],
        }}
      />

      {/* b4 — the one tech name in the clip, over the real Actions runs */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="actions" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.5}
        data={{
          from: "Gated behind unlock file",
          to: "Full approved pool, one tap",
          points: ["Node.js poller", "No manual unlock step", "Trusts the job-card approval"],
        }}
      />

      {/* b5 — the result, holds to the end, no fade */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.5}
        data={{
          a: { label: "approvals needed before", value: 2 },
          b: { label: "approval needed now", value: 1 },
          unit: "tap",
        }}
      />

      <Plate />
      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureOneButtonRecon: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
