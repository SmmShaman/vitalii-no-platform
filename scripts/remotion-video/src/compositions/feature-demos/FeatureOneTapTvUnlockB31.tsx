// FeatureOneTapTvUnlockB31 — feature b31 — 1280x720, 854 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Boytasks admin panel: the master override already had an on/off toggle,
// but the plain TV had none — when a leftover presence lock left it stuck
// dark, the only fix was a manual command, and the status card never said
// whose lock it even was. A fixed left column (320px) holds the running
// claim and never goes away — the archetype's own rule ("the only recurring
// element is the column"). The big stage on the right swaps content per beat:
// b1  15-170  "override has a toggle, the plain TV had none"     statusFocus over the live feature page
// b2 170-404  "fixed it by hand, one command at a time, no name"  cornerTags over the live feature page (scrolled)
// b3 404-639  "two buttons + a Cloudflare Workers endpoint name it" handoffExplain, drawn (no commit URL verified)
// b4 639-854  "one tap, and it tells you whose lock it is"        drawn: LogWindow of real facts + result card,
//             holds at full brightness to the end (gate 2: never the feature page or hub last).
// Only one tech name in the whole clip: Cloudflare Workers, inside b3's
// handoffExplain data, matching the one tech mention in the spoken beat.
// The sidebar column is painted LAST in the tree so it stays opaque over
// whatever MotionInsert/LiveWindow renders underneath it (both are full-bleed).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, Arrive, cut } from "./motion-primitives";
import { LiveWindow, LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/b31.json";

const B1 = 15;
const B2 = 170;
const B3 = 404;
const B4 = 639;
const END = 854;

/** Dawn's own accent (#2563EB) goes muddy on the dark stage; a lifted sky-blue twin. */
const ACCENT = "#5B9BFF";
const STAGE = "#0E1526";

/** Module-level sidebar rectangle (plain numbers) — the host checks coverage from this. */
const SIDEBAR = { x: 0, y: 0, w: 320, h: 720 };
/** The free rectangle to the right of the sidebar — every effect/window stages inside it. */
const STAGE_AREA = { x: SIDEBAR.w, y: 0, w: 1280 - SIDEBAR.w, h: 720 };

function claimFor(frame: number): string {
  if (frame < B2) return "NO ON/OFF BUTTON";
  if (frame < B3) return "FIXED BY HAND, NO NAME";
  if (frame < B4) return "TWO BUTTONS + ENDPOINT";
  return "ONE TAP, NAMED CHILD";
}

function dotIndex(frame: number): number {
  if (frame < B2) return 0;
  if (frame < B3) return 1;
  if (frame < B4) return 2;
  return 3;
}

const SidebarClaim: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const active = dotIndex(frame);
  const claim = claimFor(frame);
  return (
    <div
      style={{
        position: "absolute",
        left: SIDEBAR.x,
        top: SIDEBAR.y,
        width: SIDEBAR.w,
        height: SIDEBAR.h,
        background: P.card,
        borderRight: `2px solid ${P.border}`,
        fontFamily,
      }}
    >
      <div style={{ position: "absolute", left: 28, top: 36, fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
        BOYTASKS
      </div>
      <div style={{ position: "absolute", left: 28, top: 58, fontSize: 15, fontWeight: 700, color: P.muted }}>
        Screen-Time &amp; Task Panel
      </div>

      <div style={{ position: "absolute", left: 28, right: 28, top: 320 }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, color: P.muted, marginBottom: 10 }}>
          RUNNING CLAIM
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, lineHeight: 1.25 }}>{claim}</div>
      </div>

      <div style={{ position: "absolute", left: 28, bottom: 48, display: "flex", gap: 10 }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: i === active ? P.accent : P.border,
            }}
          />
        ))}
      </div>
    </div>
  );
};

/** b1 — one-line product plate naming the real app, so "TV unlock" isn't a
 * bare metaphor; sits in the stage window's clear top strip, above
 * statusFocus's own claim panel. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (cut(frame, B1, B2) !== 1) return null;
  const box = { x: SIDEBAR.w + 40, y: 130, w: 560, h: 72 };
  return (
    <Arrive at={B1 + 4} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          maxWidth: box.w,
          padding: "10px 18px",
          background: "rgba(8,8,8,0.82)",
          border: `1.5px solid ${ACCENT}`,
          borderRadius: 4,
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: ACCENT }}>BOYTASKS</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#F5F5F5", opacity: 0.9, marginTop: 2, lineHeight: 1.35 }}>
          screen-time &amp; task system for my 3 kids — YouTube unlocks after school + chores
        </div>
      </div>
    </Arrive>
  );
};

/** b3 — glosses the one tech term so "Cloudflare Workers" isn't a bare name. */
const JargonGloss: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B3 + 40 || frame >= B4) return null;
  const box = { x: 980, y: 40, w: 260, h: 44 };
  return (
    <Arrive at={B3 + 40} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: P.accentBg,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 4,
          fontSize: 14,
          fontWeight: 700,
          color: P.ink,
          fontFamily,
        }}
      >
        CLOUDFLARE WORKERS — serverless backend code
      </div>
    </Arrive>
  );
};

// Real facts from the feature row, not invented: the two new endpoints, the
// status card reading the lock's offender off the API response, mapping the
// child key to a real name (one of the same three kids used elsewhere in
// this product), and noting the reason when it's a crossed break.
const LOG_LINES: LogLine[] = [
  { text: "POST /api/tv/unlock → clears presence_lock, power=on", tone: "accent" },
  { text: "POST /api/tv/lock   → power=off", tone: "accent" },
  { text: "status.lock_owner_key = 'artemii'", tone: "ink" },
  { text: "child_key→name lookup: artemii → Artemii", tone: "ink" },
  { text: "reason: crossed break window", tone: "muted" },
  { text: "card: 'Waiting on Artemii — crossed break'", tone: "success" },
  { text: "fix: one tap in the panel, no command line", tone: "success" },
];

const ResultCard: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B4 + 40) return null;
  const box = { x: 760, y: 160, w: 420, h: 420 };
  return (
    <Arrive at={B4 + 40} kind="punch" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          borderRadius: 8,
          boxShadow: "10px 10px 0 rgba(0,0,0,0.5)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          fontFamily,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, fontWeight: 800, color: P.ink }}>2</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>new endpoints</div>
        </div>
        <div style={{ width: 280, height: 2, background: P.border }} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, fontWeight: 800, color: P.accent }}>1 tap</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>fixes it, names it</div>
        </div>
      </div>
    </Arrive>
  );
};

const STAGE_WIN = { x: STAGE_AREA.x + 40, y: 110, w: STAGE_AREA.w - 80, h: 500 };

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: a master toggle exists, the plain TV has none */}
      {cut(frame, B1, B2) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page"
          title="vitalii.no/features"
          from={B1}
          hold={B2 - B1}
          opacity={1}
          win={STAGE_WIN}
        />
      )}
      <MotionInsert
        effect="statusFocus"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.72}
        area={STAGE_AREA}
        data={{
          title: "Before: TV power",
          claims: [
            { text: "Master override has an on/off toggle?", verdict: "yes" },
            { text: "The plain TV has one too?", verdict: "no" },
          ],
        }}
      />
      <ProductPlate />

      {/* b2 — the cost: fixed by hand, one command at a time, no name shown */}
      {cut(frame, B2, B3) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page2"
          title="vitalii.no/features"
          from={B2}
          hold={B3 - B2}
          opacity={1}
          win={STAGE_WIN}
        />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.72}
        area={STAGE_AREA}
        data={{
          statement: "A stuck lock meant fixing it by hand",
          tags: ["SSH into the panel", "Run the unlock by hand", "Guess whose lock it was", "Card named no one"],
        }}
      />

      {/* b3 — the fix: two buttons + a Workers endpoint, drawn (no commit URL verified) */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        area={STAGE_AREA}
        data={{
          from: "Fixed by hand, card names no one",
          to: "Two buttons, card names the child",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Unlock / lock buttons", "Cloudflare Workers endpoint", "Card reads the real child name"],
        }}
      />
      <JargonGloss />

      {/* b4 — drawn result only: never the feature page or hub (gate 2) */}
      {frame >= B4 && (
        <LogWindow
          lines={LOG_LINES}
          title="tv unlock · live"
          from={B4 + 4}
          every={16}
          opacity={1}
          win={{ x: STAGE_AREA.x + 40, y: 140, w: 640, h: 500 }}
        />
      )}
      <ResultCard />

      <SidebarClaim />
    </AbsoluteFill>
  );
};

export const FeatureOneTapTvUnlockB31: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
