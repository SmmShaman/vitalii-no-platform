// FeatureRemoteControlPageParentsB122 — feature b122 — 1280x720, 826 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per spoken sentence, chosen by what changes on screen, staged
// over the real product as evidence; one owner of the frame; a reading hold at the
// end of every beat; cuts, not fades.
//
// Beat → effect (data only from the feature row and commit 04d50ee):
// b1 15-151   "I kept crossing the room just to switch the TV or fix the volume"
//             titleTakeover over the feature's own page (backdrop). The split-duel
//             band wipes in: left "KIDS' GATE" (Boytasks), right a dashed "not
//             built yet" placeholder — the remote does not exist yet.
// b2 151-296  "the kids' gate app couldn't let me touch the TV without a backdoor"
//             cornerTags: the claim + four facts, over the page lower down. A
//             small forbidden badge lands on the right placeholder.
// b3 296-450  "so I built a parents-only remote page that talks to the TV over adb"
//             pipelineFlow: /remote → bridge.py → adb (commit 04d50ee, "the TV
//             remote on a parent's phone"), over the features hub. The right
//             placeholder punches into a solid "/remote → bridge.py" panel; the
//             forbidden badge is gone.
// b4 450-613  "like a universal remote that only works through the same lock"
//             keywordCaption, over the hub. A chip bridging the two halves reads
//             "SAME ALLOW-LIST".
// b5 613-826  "I can change the channel from my phone — channels unlocked beyond
//             the gate: zero" — a LogWindow plays the session (adb commands
//             filtered through the allow-list, built from the feature's own
//             facts) under cardCounter's three zeroed categories. Drawn only —
//             the last beat is never the feature page or the hub. Both halves of
//             the band glow success-green and hold at full brightness to the end.
//
// Persistent element: the split-duel lower third (archetype 0), b1 through b5 —
// left "KIDS' GATE" vs right "PARENT REMOTE", converging on one shared allow-list.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b122.json";

const B1 = 15;
const B2 = 151;
const B3 = 296;
const B4 = 450;
const B5 = 613;
const END = 826;

/** Accent tuned for the dark stage (slate's #0E7490 reads muddy on a black plate). */
const ACCENT = "#5FD3E0";
const STAGE = "#0B1620";

// Split-duel band geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const DIVIDER_X = LT.x + LT.w / 2;
const LEFT_X = LT.x + 22;
const RIGHT_X = DIVIDER_X + 30;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const SplitDuel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const remoteBuilt = frame >= B3 + 20;
  const resolved = frame >= B5 + 60;
  const toneCol = resolved ? P.success : P.ink;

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
        <div style={{ position: "absolute", left: DIVIDER_X - 1, top: LT.y + 10, width: 2, height: LT.h - 20, background: P.border }} />
        <div style={{ position: "absolute", left: LEFT_X, top: LT.y + 14, width: 230 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: toneCol }}>KIDS&apos; GATE</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.25 }}>
            Boytasks
            <br />
            screen-time &amp; task gate
          </div>
        </div>
      </Arrive>

      {/* right placeholder — "not built yet" until b3 */}
      {!remoteBuilt && (
        <Arrive at={B1 + 20} kind="rise" box={{ x: RIGHT_X, y: LT.y + 16, w: 240, h: 60 }}>
          <div
            style={{
              position: "absolute",
              left: RIGHT_X,
              top: LT.y + 16,
              width: 240,
              height: 60,
              borderRadius: 4,
              border: `2px dashed ${P.muted}`,
              color: P.muted,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            PARENT REMOTE — not built yet
          </div>
        </Arrive>
      )}

      {/* b2 — a forbidden badge lands on the placeholder, gone once the remote is built */}
      {frame >= B2 + 10 && !remoteBuilt && (
        <div
          style={{
            position: "absolute",
            left: RIGHT_X + 190,
            top: LT.y + 6,
            fontSize: 22,
            transform: `scale(${punchScale(sec(frame, B2 + 10, fps), 0)})`,
          }}
        >
          ⛔
        </div>
      )}

      {/* b3 — the remote exists: a solid panel replaces the placeholder */}
      {remoteBuilt && (
        <div
          style={{
            position: "absolute",
            left: RIGHT_X,
            top: LT.y + 16,
            width: 240,
            height: 60,
            borderRadius: 4,
            background: resolved ? P.successBg : P.accentBg,
            border: `2px solid ${resolved ? P.successEdge : P.accentEdge}`,
            color: P.ink,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${punchScale(sec(frame, B3 + 20, fps), 0)})`,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.6, color: resolved ? P.success : P.accent }}>PARENT REMOTE</div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>/remote → bridge.py</div>
        </div>
      )}

      {/* b4 — a chip bridges the two halves: same allow-list enforces both */}
      {frame >= B4 + 20 && (
        <div
          style={{
            position: "absolute",
            left: DIVIDER_X - 90,
            top: LT.y - 14,
            width: 180,
            height: 32,
            borderRadius: 4,
            background: resolved ? P.success : P.ink,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.2,
            transform: `scale(${punchScale(sec(frame, B4 + 20, fps), 0)})`,
          }}
        >
          SAME ALLOW-LIST
        </div>
      )}

      {/* b5 — the result: zero new channels, held at full brightness to the end */}
      {resolved && (
        <div
          style={{
            position: "absolute",
            left: RIGHT_X,
            top: LT.y + 60,
            fontSize: 13,
            fontWeight: 800,
            color: P.success,
            transform: `scale(${punchScale(sec(frame, B5 + 60, fps), 0)})`,
          }}
        >
          +0 new channels
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Crossing the room, every time", kicker: "Just to flip the input or fix the volume" }}
      />

      {/* b2 — the gate's all-or-nothing lock */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.6 }} />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "The gate had no safe switch",
          tags: ["Blocks YouTube", "Blocks NRK too", "No TV control", "All-or-nothing"],
        }}
      />

      {/* b3 — the fix: a parents-only remote page talking to the TV over adb */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Parent opens /remote", "Session starts bridge.py", "Commands sent over adb"],
          result: "One phone, one TV",
          system: "bridge.py (adb bridge)",
        }}
      />

      {/* b4 — the plain-language analogy */}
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
          line1: "A universal remote",
          line2: "that only unlocks what the gate already allows",
          keywords: ["universal remote", "gate already allows"],
        }}
      />

      {/* b5 — the result: a live session filtered through the allow-list, zero new channels.
          Drawn only (gate: last beat is never the feature page/hub), holds to the end. */}
      <LogWindow
        title="bridge.py (TV session)"
        from={B5 + 4}
        every={16}
        opacity={1}
        win={{ x: 150, y: 150, w: 980, h: 420 }}
        fontSize={20}
        lines={[
          { t: "19:02", text: "session start -> bridge.py (TV)", tone: "accent" },
          { t: "19:02", text: "cmd: KEYCODE_VOLUME_UP -> sent", tone: "ink" },
          { t: "19:03", text: "cmd: open nrk.no/direkte -> allowed", tone: "success" },
          { t: "19:03", text: "cmd: open youtube.com/watch?v=x7 -> blocked, not on allow-list", tone: "danger" },
          { t: "19:04", text: "cmd: KEYCODE_DPAD_RIGHT -> sent", tone: "ink" },
          { t: "19:05", text: "session end -> 0 channels unlocked beyond gate", tone: "success" },
        ]}
      />
      <MotionInsert
        effect="cardCounter"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.55}
        base={STAGE}
        data={{
          cards: [
            { label: "NRK channels", value: 0 },
            { label: "YouTube / other apps", value: 0 },
            { label: "Admin backdoors", value: 0 },
          ],
          unit: "",
          totalLabel: "New channels unlocked",
        }}
      />

      <SplitDuel />
    </AbsoluteFill>
  );
};

export const FeatureRemoteControlPageParentsB122: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
