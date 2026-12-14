// FeatureTvWallWalksThroughB89 — feature b89 — 1280x720, 935 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Boytasks' kids quiz wall vs. the family calendar — the wall just grabbed the next
// card off a deck with no link to tomorrow's real class. Boytasks has no public
// GitHub repo (it runs on Cloudflare Workers, source is private), so b4/b5 are
// drawn only — no commit diff is shown; b5's LogWindow lines come only from the
// feature's own numbers (nightly sync widened 1 -> 2 drifted schedules re-aligned,
// plus the real re-align cap from commit 8e02378: 2 fires/slot, 14/night).
//
// Wave D1 fix (2026-12-14): a blind viewer scored clarity 6/thesis 9 and named five
// problems. Fixes, composition-level only (no edits to shared effect files):
// - b1 gets a one-line product plate ("BOYTASKS...") — the product name never
//   appeared on screen before. Plate darkened (0.66 -> 0.85) to stop background
//   article text bleeding through.
// - b2 gets its own claim as an on-screen banner (timelineNodes has no caption
//   field at all, so the line was previously audio-only). Node dates relabelled
//   "Tymur"/"Artemii" (Latin transliteration) so they read in an all-English frame.
//   Plate darkened 0.7 -> 0.85.
// - b3 now plays more of the feature's OWN page (shot "page3") instead of the
//   site-wide features hub, which showed unrelated other-feature teasers bleeding
//   through. A "Cloudflare Workers" gloss chip names what the system actually is.
//   Plate darkened 0.7 -> 0.85.
// - b4's two flanking "rise" cards used to sit on top of percentRing's own centered
//   card (which can span nearly the full frame once its text wraps) and clipped the
//   headline. Removed; the 📅/📺 pairing now rides in the effect's own `notes` field,
//   which lays out without collision.
// - b5 gets two more real log lines (the commit's own "2 fires/slot, cap 14"
//   budget) so the reveal keeps moving later into the hold instead of stalling on
//   an unchanging frame.
//
// Beat -> picture (data only from the feature row, no invented numbers):
// b1 15-164   "a quiz wall and the family calendar told two different stories"
//             keywordCaption over the feature's own page (backdrop), keying on
//             "two different stories". Card-deck lower third appears as a messy
//             pile. Product plate names Boytasks.
// b2 164-342  "the wall just grabbed the next card, never checking tomorrow"
//             timelineNodes over the page scrolled further down — the wall's own
//             deck of kid/subject cards, one flagged active with no link to the
//             real calendar. One deck card flips a "wrong day" tag. A banner states
//             the claim on screen since the effect carries no caption of its own.
// b3 342-557  "it walks tomorrow's real timetable, child by child, subject by subject"
//             pipelineFlow over more of the feature's own page (backdrop) — three
//             steps, naming Cloudflare Workers once (glossed by a chip). Deck cards
//             align into a green, ordered row.
// b4 557-717  "a glowing ring lights the matching day, calendar and wall agree"
//             percentRing, drawn (no backdrop — no verified commit URL): a 100%
//             glowing ring lands on "Calendar and wall now agree", followed by the
//             📅/📺 pairing and "Same day, same subject" as the effect's own notes.
//             A check badge lands on the deck row below.
// b5 717-935  "a small Cloudflare Workers job now catches up two drifted
//             schedules a night instead of one"
//             DRAWN LogWindow, lines built only from the feature's own numbers
//             (1 -> 2 drifted schedules re-aligned/night, plus the real re-align
//             budget from commit 8e02378); holds to the end at full brightness,
//             no fade.
//
// Persistent element: the card-deck lower third (archetype 3) lives at y>=606 and
// visibly changes at every beat boundary (b1 appear, b2 tag flip, b3 align+recolor,
// b4 check badge, b5 label swap) while the upper 580px carries each beat's own
// effect or drawn result.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b89.json";

const B1 = 15;
const B2 = 164;
const B3 = 342;
const B4 = 557;
const B5 = 717;
const END = 935;

/** Brighter than slate's own accent (#0E7490) so it reads on the dark stage plate. */
const ACCENT = "#22B8D6";
const STAGE = "#121A22";

// Lower third geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const CHIP_X0 = 268;
const CHIP_W = 230;
const CHIP_GAP = 26;
const CHIP_X = [CHIP_X0, CHIP_X0 + CHIP_W + CHIP_GAP, CHIP_X0 + (CHIP_W + CHIP_GAP) * 2];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3: the scattered pile straightens into an ordered, matching row.
  const hand = tween(sec(frame, B3, fps), 0, 0.6, ease.power3InOut);
  const isNew = frame >= B3;
  const tone = isNew ? P.success : P.danger;
  const jitter = [6, -4, 8].map((j) => mix(hand, j, 0));

  const label = frame >= B5 ? "SYNCED NIGHTLY" : frame >= B3 ? "WALL = CALENDAR" : "QUIZ WALL";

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 30, width: 190 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>{label}</div>
        </div>
      </Arrive>

      {[0, 1, 2].map((i) => (
        <Arrive key={i} at={B1 + 18 + i * 8} kind="rise" box={{ x: CHIP_X[i], y: LT.y + 14 + jitter[i], w: CHIP_W, h: 64 }}>
          <div
            style={{
              position: "absolute",
              left: CHIP_X[i],
              top: LT.y + 14 + jitter[i],
              width: CHIP_W,
              height: 64,
              background: isNew ? P.successBg : P.dangerBg,
              border: `2px solid ${isNew ? P.successEdge : P.dangerEdge}`,
              borderRadius: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: 1,
              color: tone,
            }}
          >
            {isNew ? `MATCHED ${i + 1}` : "WRONG DAY"}
          </div>
        </Arrive>
      ))}

      {frame >= B4 + 20 && (
        <div
          style={{
            position: "absolute",
            left: CHIP_X[1] + CHIP_W - 18,
            top: LT.y - 10,
            width: 36,
            height: 36,
            borderRadius: 18,
            background: P.success,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 800,
            transform: `scale(${punchScale(sec(frame, B4 + 20, fps), 0)})`,
          }}
        >
          ✓
        </div>
      )}
    </div>
  );
};

const RESULT_LINES: LogLine[] = [
  { t: "02:00", text: "nightly sync: scan family calendars", tone: "muted" },
  { t: "02:00", text: "drifted schedule found", tone: "danger" },
  { t: "02:00", text: "re-align schedule 1", tone: "accent" },
  { t: "02:00", text: "re-align schedule 2", tone: "accent" },
  { t: "02:00", text: "before: 1 re-aligned / night", tone: "muted" },
  { t: "02:00", text: "after: 2 re-aligned / night", tone: "success" },
  { t: "02:00", text: "re-align budget: 2 fires / slot, cap 14 / night", tone: "muted" },
  { t: "02:00", text: "within budget — no throttling needed", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the mismatch, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.85}
        data={{
          line1: "A quiz wall and the family calendar",
          line2: "told two different stories about the same day",
          keywords: ["two different stories"],
        }}
      />
      {frame >= B1 && frame < B2 && (
        <Arrive at={B1 + 6} kind="wipe" box={{ x: 40, y: 40, w: 460, h: 48 }}>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 40,
              width: 460,
              height: 48,
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              background: P.card,
              border: `1px solid ${P.border}`,
              borderRadius: 999,
              fontFamily,
              fontSize: 15,
              fontWeight: 800,
              color: P.ink,
              letterSpacing: 0.3,
            }}
          >
            BOYTASKS — school &amp; chore tasks gate YouTube time
          </div>
        </Arrive>
      )}

      {/* b2 — what the wall actually did (problem_en) */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="timelineNodes"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.85}
        data={{
          nodes: [
            { date: "Tymur", label: "Matematikk" },
            { date: "Artemii", label: "Norsk" },
            { date: "Artemii", label: "Engelsk" },
          ],
          activeIndex: 1,
        }}
      />
      {frame >= B2 + 15 && frame < B3 && (
        <Arrive at={B2 + 15} kind="wipe" box={{ x: 140, y: 40, w: 1000, h: 64 }}>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 40,
              width: 1000,
              height: 64,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.95)",
              border: `1px solid ${ACCENT}`,
              borderRadius: 10,
              fontFamily,
              fontSize: 22,
              fontWeight: 800,
              color: "#111827",
              textAlign: "center",
            }}
          >
            The wall just grabbed the next card — never checked tomorrow
          </div>
        </Arrive>
      )}

      {/* b3 — the fix, over more of the feature's own page */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page3" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.85}
        data={{
          steps: ["Read each kid's calendar column", "Pull tomorrow's class order", "Walk subjects in that order"],
          result: "Wall matches tomorrow's timetable",
          system: "Cloudflare Workers",
        }}
      />
      {frame >= B3 + 10 && frame < B4 && (
        <Arrive at={B3 + 10} kind="wipe" box={{ x: 40, y: 40, w: 460, h: 48 }}>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 40,
              width: 460,
              height: 48,
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              background: P.card,
              border: `1px solid ${P.border}`,
              borderRadius: 999,
              fontFamily,
              fontSize: 15,
              fontWeight: 800,
              color: P.ink,
              letterSpacing: 0.3,
            }}
          >
            Cloudflare Workers — servers that run the nightly sync
          </div>
        </Arrive>
      )}

      {/* b4 — no verified commit URL, so no diff is shown — percentRing instead */}
      <MotionInsert
        effect="percentRing"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        data={{
          value: 100,
          label: "Calendar and wall now agree",
          notes: ["📅 Family calendar  =  📺 Quiz wall", "Same day, same subject"],
        }}
      />

      {/* b5 — drawn LogWindow, holds to the end at full brightness */}
      {frame >= B5 && (
        <LogWindow
          lines={RESULT_LINES}
          title="sync worker log"
          from={B5 + 10}
          every={16}
          opacity={1}
          win={{ x: 180, y: 140, w: 920, h: 420 }}
        />
      )}

      <CardDeck />
    </AbsoluteFill>
  );
};

export const FeatureTvWallWalksThroughB89: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
