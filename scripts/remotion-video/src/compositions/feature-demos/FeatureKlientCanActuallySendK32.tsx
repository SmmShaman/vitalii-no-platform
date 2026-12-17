// FeatureKlientCanActuallySendK32 — feature k32 — 1280x720, 872 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split duel, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Only two verified public pages exist for this feature: the feature's own vitalii.no
// write-up ("page") and the features hub ("hub"). Both are used as evidence backdrops in
// the first two beats only — gate 2 forbids either on the last beat, so b4/b5 play over a
// dark base instead. None of this feature's three given commits (director review-loop
// commits for an unrelated video pipeline) say what any beat here says, so no commit is
// shown; b3 is drawn instead, built only from solution_en/result_en (no public runtime log
// exists for this product).
//
// Persistent element (archetype 0, split duel): a left/right two-tone backdrop plus a full-
// height divider with corner plates ("BY HAND" vs "KLIENT ITSELF") that survive every beat.
// The left plate starts lit (the manual way is still true); the duel flips at b3, the exact
// moment the narration says the product now sends itself — the right plate lights up, the
// left dims, and the center marker swaps from "VS" to an arrow, never to flip back.
//
// Beat → effect (data only from problem_en/solution_en/result_en):
// b1 15-282   "every letter went out by hand... clicked 'sent' just to keep records honest"
//             cornerTags over the feature's own page (backdrop "page").
// b2 282-383  "the CRM tracked everything but sent nothing"
//             keywordCaption over the features hub (backdrop "hub").
// b3 383-589  "now it ships Letter 1 itself, through my own Gmail... like a carrier"
//             drawn: LogWindow — the send firing, built from solution_en/result_en (no
//             public VPS log for this product, no matching commit).
// b4 589-744  "a firm that bounces or opts out gets stopped automatically, before I'd notice"
//             statusFocus: three claims (a bounce stops it — yes; an opt-out stops it — yes;
//             you have to notice first — no). WAVE B2 FIX (2026-12-17): was funnelAbsorption,
//             but that effect needs 3+ inputs and this clip only has two (bounce, opt-out) —
//             it refused the data outright. statusFocus carries the same two triggers plus
//             the "before I'd notice" fact as a third claim, without inventing a third input.
// b5 744-872  "it never sends more than ten letters a day"
//             titleTakeover: the cap itself as the headline the script ends on, kicker spells
//             out it is enforced automatically. WAVE B2 FIX (2026-12-17): was ratioBars, but a
//             before/now ratio needs two nonzero values of the same unit and "before" here is
//             0 (no limit existed) — no ratio exists, so ratioBars rejected the data outright.
//             titleTakeover needs only a title, so the number survives with nothing invented.
//             Holds to the final frame, no fade.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k32.json";

const B1 = 15;
const B2 = 282;
const B3 = 383;
const B4 = 589;
const B5 = 744;
const END = 872;

/** Lighter than the mood's base accent (#0B7A5A), readable on the dark effect plate. */
const ACCENT = "#4FD9A8";
const STAGE = "#0E1F18";
const LEFT_TINT = "#1C211E";
const RIGHT_TINT = "#0B2A1F";

/** Two-tone backdrop (archetype 0) — always behind the beat content, from B1. */
const SplitBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 640, height: 720, background: LEFT_TINT }} />
      <div style={{ position: "absolute", left: 640, top: 0, width: 640, height: 720, background: RIGHT_TINT }} />
    </>
  );
};

/** Divider + corner plates + center marker (archetype 0) — always on top, from B1. */
const SplitFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const flipped = frame >= B3;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div style={{ position: "absolute", left: 638, top: 0, width: 4, height: 720, background: flipped ? P.accent : P.border }} />

      <Arrive at={B1 + 4} kind="wipe" box={{ x: 40, y: 30, w: 260, h: 64 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 30,
            width: 260,
            height: 64,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
            padding: "10px 14px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 0.6, color: flipped ? P.muted : P.danger }}>BY HAND</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 3 }}>Owner's own inbox</div>
        </div>
      </Arrive>

      <Arrive at={B1 + 4} kind="wipe" box={{ x: 980, y: 30, w: 260, h: 64 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 980,
            top: 30,
            width: 260,
            height: 64,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
            padding: "10px 14px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 0.6, color: flipped ? P.success : P.muted }}>KLIENT ITSELF</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 3 }}>Sends Letter 1 for you</div>
        </div>
      </Arrive>

      {cut(frame, B1, B3) === 1 && (
        <Arrive at={B1 + 10} kind="punch" box={{ x: 610, y: 330, w: 60, h: 60 }}>
          <div
            style={{
              position: "absolute",
              left: 610,
              top: 330,
              width: 60,
              height: 60,
              borderRadius: 30,
              background: P.card,
              border: `2px solid ${P.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 800,
              color: P.muted,
            }}
          >
            VS
          </div>
        </Arrive>
      )}

      {cut(frame, B3, END) === 1 && (
        <Arrive at={B3 + 6} kind="punch" box={{ x: 610, y: 330, w: 60, h: 60 }}>
          <div
            style={{
              position: "absolute",
              left: 610,
              top: 330,
              width: 60,
              height: 60,
              borderRadius: 30,
              background: P.accent,
              border: `2px solid ${P.accentEdge}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            →
          </div>
        </Arrive>
      )}
    </div>
  );
};

/** b3 — the send firing, built from solution_en/result_en (no public VPS log, no matching commit). */
const SendLog: React.FC = () => {
  const frame = useCurrentFrame();
  if (cut(frame, B3, B4) !== 1) return null;
  return (
    <LogWindow
      title="send-letter1.mjs"
      from={B3 + 10}
      every={22}
      opacity={1}
      win={{ x: 150, y: 150, w: 980, h: 460 }}
      lines={[
        { t: "1", text: "firm #182 -> letter 1 queued", tone: "accent" },
        { t: "2", text: "auth: owner's own Gmail account", tone: "ink" },
        { t: "3", text: "send: via Gmail API", tone: "ink" },
        { t: "4", text: "no manual click needed", tone: "muted" },
        { t: "5", text: "sent_at logged for the records", tone: "ink" },
        { t: "6", text: "status: delivered", tone: "success" },
      ]}
    />
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <SplitBackdrop />

      {/* b1 — sent by hand, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Every letter sent by hand",
          tags: ["Own inbox", "Click 'sent' myself", "Just to keep records honest", "No automation"],
        }}
      />

      {/* b2 — tracked everything, sent nothing — over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "The CRM tracked everything",
          line2: "but sent nothing",
          keywords: ["tracked", "nothing"],
        }}
      />

      {/* b3 — the send action, shown running (no public backdrop or matching commit) */}
      <SendLog />

      {/* b4 — bounce or opt-out, stopped automatically */}
      <MotionInsert
        effect="statusFocus"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "What happens on a bad signal",
          claims: [
            { text: "A bounce stops it automatically", verdict: "yes" },
            { text: "An opt-out stops it automatically", verdict: "yes" },
            { text: "You have to notice first", verdict: "no" },
          ],
        }}
      />
      {/* WAVE C FIX (2026-12-17): statusFocus's own block already spans most of the stage but
          paints only thin text — archetype 0 here reserves no horizontal band (just the corner
          plates + divider + center marker), so the bottom strip stayed bare (27/48). Filled
          with a wide bordered strip restating the payoff; SplitFrame renders after this, so the
          divider line still draws on top of it unobstructed. */}
      {cut(frame, B4, B5) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 580,
            width: 980,
            height: 100,
            background: "rgba(79,217,168,0.12)",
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
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.4, color: "#4FD9A8" }}>RESULT</div>
          <div style={{ fontSize: 21, fontWeight: 800, color: "#F1FFF8", marginTop: 6, lineHeight: 1.3 }}>
            No one has to notice and step in
          </div>
        </div>
      )}

      {/* b5 — the result: holds to the end */}
      <MotionInsert
        effect="titleTakeover"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "Never more than 10 letters a day",
          kicker: "A hard cap, enforced automatically",
        }}
      />

      <SplitFrame />
    </AbsoluteFill>
  );
};

export const FeatureKlientCanActuallySendK32: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
