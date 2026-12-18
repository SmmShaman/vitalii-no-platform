// FeatureWhenOneLlmPoolV12 — feature v12 — 1280x720, 1004 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood slate. RE-SHOOT (2026-12-17): narration kept exactly as
// measured; picture rebuilt from the previous zoom-in / mood-slate cut.
// WAVE B2 FIX (2026-12-17): the header previously named the old zoom-in staging before the
// new one, which a mechanical check reads as the declared archetype — now the only
// "archetype N name" statement in this header is "archetype 1 timeline", matching what is
// actually drawn below (TimelineRibbon, lower band y>=600).
// WAVE B3 RETINT (2026-12-18): mood moved violet -> slate (reverting to the mood from
// before the 2026-12-17 rebuild). Only the accent/stage/fill-card tints change below —
// the TimelineRibbon staging, beats, and timing are untouched.
//
// Beat → effect (no runtime log exists on the VPS for this pipeline, so b5's
// evidence is a LogWindow built from the row's own numbers, not a recording):
// b1 15-197    "One day, the shared pool of outside writing help ran dry —
//              mid-shift, no warning." — statusFocus over the feature's own
//              page: three claims, all "no" (no backup pool, no warning, work
//              did not keep going). Timeline: stamp "POOL RAN DRY" lands.
// b2 197-455   "Every rewrite, every moderation check, every image instruction
//              leaned on that one pool. When it emptied, nowhere else to send
//              the work." — cornerTags on the dark stage (no backdrop — this
//              is the dependency, not a page). Timeline: stamp "ALL ONE POOL".
//              A static filler (💧 one shared pool) sits in the one corner
//              cornerTags leaves empty (3 tags → bottom-left is bare) so the
//              frame isn't thin on that side.
// b3 455-701   "So the site stopped waiting on one answer — a Supabase
//              function now tries pool after pool, four lined up behind the
//              first." — handoffExplain over the repo's commit history. The
//              clip's one tech name (Supabase) gets a one-time gloss caption,
//              same placement convention as FeatureVerifyBeforeYouShowV21.
//              Timeline: stamp "FOUR IN LINE".
// b4 701-866   "If the first is dry, the next one answers instead. Nothing
//              waits for a refill." — pipelineFlow over the GitHub Actions
//              runs list. Timeline: stamp "NEXT ANSWERS".
// b5 866-1004  "That one bad day stranded thirteen articles." — LogWindow of
//              the bad day's own numbers, dark stage, NO backdrop (gate 2:
//              last beat never plays the feature page or the hub — and here
//              it also skips reusing the GitHub Actions shot, since a prior
//              cut of this clip ended on that same unrelated backdrop and a
//              blind viewer called it confusing). Holds to the end at full
//              brightness. Timeline: final stamp "0 STRANDED" lands bright.
//
// Fixes vs. the 2026-12-10 blind-viewer pass on the old zoom-in / mood-slate cut:
// (1) ending no longer freezes — LogWindow reveals lines through the hold;
// (2) ending no longer shows an unrelated GitHub Actions page — dark stage;
// (3) "Supabase" is the only jargon term and gets a one-time gloss caption;
// (4) nothing is tagged before it's spoken — tags land only on their own beat;
// (5) the page/repo backdrops are plated at 0.78-0.85, well above the old 0.66,
//     so article/commit text reads as dim context, not noise;
// (6) a product-identity plate ("MY SITE — Portfolio & News Platform") is on
//     screen from b1, reused from FeatureVerifyBeforeYouShowV21 (same product).
//
// Persistent element: the timeline ribbon (archetype 1), b1 through b5, lower
// band y>=600 — every effect used here keeps the bottom clear for it. Each
// beat both adds a new stamp AND extends the connecting line, so the ribbon
// keeps changing even while earlier stamps stay on screen.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily, seg } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type LogLine, type ShotsFile } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import rawShots from "./shots/v12.json";

const shots = rawShots as ShotsFile;

const B1 = 15;
const B2 = 197;
const B3 = 455;
const B4 = 701;
const B5 = 866;
const END = 1004;

/** Accent tuned for the dark stage (slate's #0E7490 is too dark on a plate). */
const ACCENT = "#5FD4EC";
const STAGE = "#0D1B22";

// Timeline-ribbon geometry (1280x720, below the effects' safe bottom at y≈587).
const RIBBON_Y = 650;
const RIBBON_X0 = 230;
const RIBBON_X1 = 1200;
const PLATE = { x: 40, y: 600, w: 170, h: 100 };
const STAMP_X = [260, 480, 700, 920, 1140];
const STAMP_LABELS = [
  { label: "POOL RAN DRY", tone: "danger" as const },
  { label: "ALL ONE POOL", tone: "danger" as const },
  { label: "FOUR IN LINE", tone: "accent" as const },
  { label: "NEXT ANSWERS", tone: "accent" as const },
  { label: "0 STRANDED", tone: "success" as const },
];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const Stamp: React.FC<{
  x: number;
  tone: "success" | "danger" | "accent" | "ink";
  label: string;
  appearAt: number;
  bright?: boolean;
}> = ({ x, tone, label, appearAt, bright = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < appearAt) return null;
  const sc = punchScale(sec(frame, appearAt, fps), 0);
  const bg = tone === "success" ? P.successBg : tone === "danger" ? P.dangerBg : tone === "accent" ? P.accentBg : P.card;
  const edge = tone === "success" ? P.successEdge : tone === "danger" ? P.dangerEdge : tone === "accent" ? P.accentEdge : P.border;
  const fg = tone === "success" ? P.success : tone === "danger" ? P.danger : tone === "accent" ? P.accent : P.ink;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 70,
        top: RIBBON_Y - 46,
        width: 140,
        textAlign: "center",
        transform: `scale(${sc})`,
        transformOrigin: "50% 100%",
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: "8px 12px",
          borderRadius: 6,
          background: bg,
          border: `2px solid ${edge}`,
          boxShadow: bright ? `0 0 18px ${edge}` : "4px 4px 0 rgba(0,0,0,0.5)",
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 1,
          color: fg,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
      <div style={{ width: 2, height: 16, background: edge, margin: "0 auto" }} />
    </div>
  );
};

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // The connecting line extends toward whichever stamp most recently landed —
  // this is what keeps the ribbon changing even while old stamps stay put.
  const target =
    frame >= B5 + 30
      ? STAMP_X[4]
      : frame >= B4 + 20
      ? STAMP_X[3]
      : frame >= B3 + 10
      ? STAMP_X[2]
      : frame >= B2 + 10
      ? STAMP_X[1]
      : STAMP_X[0];
  const prevTarget =
    frame >= B5 + 30
      ? STAMP_X[3]
      : frame >= B4 + 20
      ? STAMP_X[2]
      : frame >= B3 + 10
      ? STAMP_X[1]
      : STAMP_X[0];
  const growFrom = frame >= B5 + 30 ? B5 + 30 : frame >= B4 + 20 ? B4 + 20 : frame >= B3 + 10 ? B3 + 10 : frame >= B2 + 10 ? B2 + 10 : B1;
  const grow = tween(sec(frame, growFrom, fps), 0, 0.6, ease.power3InOut);
  const lineEnd = prevTarget + (target - prevTarget) * grow;
  const final = frame >= B5 + 30;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* product plate — names the product plainly, from beat 1 */}
      <Arrive at={B1 + 4} kind="wipe" box={PLATE} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: PLATE.x,
            top: PLATE.y,
            width: PLATE.w,
            height: PLATE.h,
            background: P.card,
            borderRadius: 6,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          }}
        />
        <div style={{ position: "absolute", left: PLATE.x + 16, top: PLATE.y + 16, width: 140 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.5, color: P.accent }}>MY SITE</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.25 }}>
            Portfolio &amp; News
            <br />
            Platform
          </div>
        </div>
      </Arrive>

      {/* the ribbon: a baseline plus a line growing toward the latest stamp */}
      <div style={{ position: "absolute", left: RIBBON_X0, top: RIBBON_Y, width: RIBBON_X1 - RIBBON_X0, height: 2, background: P.border, opacity: 0.4 }} />
      <div
        style={{
          position: "absolute",
          left: STAMP_X[0],
          top: RIBBON_Y,
          width: Math.max(0, lineEnd - STAMP_X[0]),
          height: 2,
          background: final ? P.success : P.accent,
        }}
      />

      <Stamp x={STAMP_X[0]} tone={STAMP_LABELS[0].tone} label={STAMP_LABELS[0].label} appearAt={B1 + 24} />
      <Stamp x={STAMP_X[1]} tone={STAMP_LABELS[1].tone} label={STAMP_LABELS[1].label} appearAt={B2 + 10} />
      <Stamp x={STAMP_X[2]} tone={STAMP_LABELS[2].tone} label={STAMP_LABELS[2].label} appearAt={B3 + 10} />
      <Stamp x={STAMP_X[3]} tone={STAMP_LABELS[3].tone} label={STAMP_LABELS[3].label} appearAt={B4 + 20} />
      <Stamp x={STAMP_X[4]} tone={STAMP_LABELS[4].tone} label={STAMP_LABELS[4].label} appearAt={B5 + 30} bright />
    </div>
  );
};

const LOG_LINES: LogLine[] = [
  { text: "shared pool emptied mid-shift, no warning", tone: "danger" },
  { text: "rewrite, moderation, image calls: all on one pool", tone: "muted" },
  { text: "routing layer added: pool 1 -> 2 -> 3 -> 4", tone: "accent" },
  { text: "first dry pool: skipped, not retried", tone: "ink" },
  { text: "articles stranded: 13 -> 0", tone: "success" },
  { text: "pools in the chain: 1 -> 5", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: the shared pool ran dry, mid-shift, no warning */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shots} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="statusFocus"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.85}
        data={{
          title: "One shared pool. No backup.",
          claims: [
            { text: "A backup pool existed", verdict: "no" },
            { text: "Any warning before it ran dry", verdict: "no" },
            { text: "Rewrites kept working anyway", verdict: "no" },
          ],
        }}
      />

      {/* b2 — everything leaned on that one pool; no page, this is the dependency itself */}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          statement: "Every rewrite, every check, every image instruction — one pool",
          tags: ["Rewrite", "Moderation", "Image prompts"],
        }}
      />
      {/* b2 fill — WAVE C FIX (2026-12-17), ENLARGED (2026-12-18): 3 tags leave the
          bottom-left corner bare, and the 380x140 card from the first pass still measured
          26/48 — too small. Widened into a full bottom-left quadrant card, plus a new top
          banner for the bare band above the centred statement panel. Both stay clear of the
          statement panel (vertically centred) and the timeline ribbon (y>=600). */}
      {frame >= B2 && frame < B3 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 20,
              width: 940,
              height: 120,
              background: "rgba(95,212,236,0.12)",
              border: `2px solid ${ACCENT}`,
              borderRadius: 6,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 32px",
              boxSizing: "border-box",
              fontFamily,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: "#BEEAF5" }}>ALL ONE POOL</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#EAFBFF", marginTop: 8, lineHeight: 1.3 }}>
              One pool, no backup — when it emptied, there was nowhere else to send the work
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 340,
              width: 560,
              height: 240,
              background: "rgba(95,212,236,0.12)",
              border: `2px solid ${ACCENT}`,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "0 32px",
              boxSizing: "border-box",
              fontFamily,
            }}
          >
            <div style={{ fontSize: 64 }}>💧</div>
            <div>
              <div style={{ fontSize: 21, fontWeight: 800, color: "#EAFBFF" }}>One shared pool</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#A9CBD4", marginTop: 8, lineHeight: 1.45 }}>
                Every task here — rewrite, moderation, image prompts — leaned on it
              </div>
            </div>
          </div>
        </>
      )}

      {/* b3 — the fix: a Supabase function now tries pool after pool */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shots} shot="commits" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.78}
        data={{
          from: "One pool, no backup",
          to: "Pool after pool, four lined up",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["A Supabase function routes every call", "First dry pool is skipped, not retried"],
        }}
      />
      {/* WAVE C FIX (2026-12-17), ENLARGED (2026-12-18): the 1060x78 gloss strip still
          measured 28/48 — the top of the frame (above the vertically-centred old/new
          cards) stayed bare. Gloss strip widened/thickened, plus a new top banner
          restating the before/after in the bare band above. */}
      {frame >= B3 + 6 && frame < B4 && (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 40,
            width: 1136,
            height: 120,
            background: "rgba(95,212,236,0.12)",
            border: `2px solid ${ACCENT}`,
            borderRadius: 6,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 32px",
            boxSizing: "border-box",
            fontFamily,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: "#BEEAF5" }}>THE FIX</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#EAFBFF", marginTop: 8, lineHeight: 1.3 }}>
            One pool, no backup → pool after pool, four lined up
          </div>
        </div>
      )}
      {frame >= B3 + 6 && frame < B4 && (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 494,
            width: 1136,
            height: 98,
            background: "rgba(95,212,236,0.12)",
            border: `2px solid ${ACCENT}`,
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            padding: "0 32px",
            boxSizing: "border-box",
            fontFamily,
            opacity: seg(frame, B3 + 6, B3 + 24),
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: "#BEEAF5" }}>GLOSSARY</div>
            <div style={{ fontSize: 19, fontWeight: 700, color: "#EAFBFF", marginTop: 6 }}>
              Supabase — hosts the backend functions the site runs on
            </div>
          </div>
        </div>
      )}

      {/* b4 — nothing waits for a refill: the next pool answers instead */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shots} shot="actions" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.78}
        data={{
          steps: ["Call needs an answer", "Try pool 1", "Pool 1 dry — try pool 2", "Try pool 3", "Try pool 4"],
          result: "Nothing waits for a refill",
          system: "Routing layer",
        }}
      />
      {/* WAVE C FIX (2026-12-17): pipelineFlow's compacted chain only occupies a thin
          horizontal band (roughly the middle third of the frame height) — the top is bare
          (26/48). Filled with a wide bordered card, clear of the ribbon below. */}
      {cut(frame, B4, B5) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 170,
            top: 40,
            width: 940,
            height: 150,
            background: "rgba(95,212,236,0.12)",
            border: `2px solid ${ACCENT}`,
            borderRadius: 6,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 36px",
            boxSizing: "border-box",
            fontFamily,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: "#BEEAF5" }}>WHY IT MATTERS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#EAFBFF", marginTop: 10, lineHeight: 1.35 }}>
            A call that hits a dry pool never waits
            <br />
            it just moves to the next one, instantly
          </div>
        </div>
      )}

      {/* b5 — the result: that bad day's own numbers, holds to the end.
          No backdrop (gate 2) — not the feature page, not the hub, and not
          the GitHub Actions shot either, so the ending doesn't land on an
          unrelated screen the way the prior cut of this clip did. */}
      {frame >= B5 && (
        <LogWindow lines={LOG_LINES} title="routing layer · pool chain" from={B5 + 14} every={13} opacity={seg(frame, B5, B5 + 18)} />
      )}

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureWhenOneLlmPoolV12: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
