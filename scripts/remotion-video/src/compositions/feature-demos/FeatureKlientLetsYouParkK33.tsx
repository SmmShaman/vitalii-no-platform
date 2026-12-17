// FeatureKlientLetsYouParkK33 — feature k33 — 1280x720, 892 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Only two verified public pages exist for this feature (no Klient repo/commit URL was
// handed to this clip): the feature's own vitalii.no write-up ("page") and the features
// hub ("hub"). Both are used as evidence backdrops in the first two beats only — gate 2
// forbids either on the last beat, so b5 plays over a dark base instead.
//
// Beat → effect (data only from problem_en/solution_en/result_en):
// b1 15-225   "firms I had zero interest in still sat in my list, my map..."
//             cornerTags over the feature's own page (backdrop "page").
// b2 225-390  "no way to set one aside — it kept nagging the pipeline"
//             keywordCaption over the features hub (backdrop "hub").
// b3 390-542  "now one click parks it, into a bin or a 'maybe later' pile"
//             drawn: ParkChoice shows both real destinations (bin / maybe later) named in
//             the sentence, then LogWindow — the park action firing, built from
//             solution_en/result_en (removed from list/map/counts, queued letter
//             cancelled, future auto-contact skipped) since this product keeps no public
//             runtime log. WAVE D1 FIX (2026-12-17): dropped jargon ("conveyor.mjs" ->
//             "park-firm.mjs", "generation skipped" -> "future auto-contact skipped") and
//             removed the "undo window: 12s" line, which leaked b5's own fact early.
// b4 542-677  "like archiving an email instead of leaving it in your inbox forever"
//             drawn: metaphor box, inbox (stuck forever) -> archived. No backdrop.
// b5 677-892  "anything queued stops immediately, and a misclick gives you 12s to undo"
//             statusFocus: three claims (queued work stops immediately — yes; a misclick
//             is permanent — no; 12 seconds to undo it — yes). WAVE B2 FIX (2026-12-17):
//             was ratioBars, but a before/now ratio needs two nonzero values of the same
//             unit and "before" here is 0s — no ratio exists, so ratioBars rejects the
//             data outright. statusFocus carries the same two facts (immediate stop,
//             12s undo) without inventing a ratio. Holds to the final frame, no fade.
//
// Persistent element (archetype 1): a horizontal timeline ribbon in the lower band
// (y >= 600, the effects keep it clear) — a "KLIENT" plate bottom-left, then a
// track with 5 stamps (Cluttered / Stuck / Parked / Archived / Undo 12s) that light up
// left-to-right as each beat starts, surviving every beat. WAVE D1 FIX (2026-12-17):
// enlarged and bordered the plate (blind viewer called it "tiny ... easy to miss") and
// reworded "6 Innlandet towns" to "6 towns in Norway" (unexplained regional name).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, track } from "./live-primitives";
import shotsFile from "./shots/k33.json";

const B1 = 15;
const B2 = 225;
const B3 = 390;
const B4 = 542;
const B5 = 677;
const END = 892;

/** Lighter than the mood's base accent (#5B37D4), readable on the dark effect plate. */
const ACCENT = "#9B7BFF";
const STAGE = "#17132B";

// Ribbon geometry — lower band, y >= 600, clear of the effects above it.
const TRACK_Y = 676;
const TRACK_X0 = 300;
const STX = [300, 533, 765, 998, 1230];
const BS = [B1, B2, B3, B4, B5];
const LABELS = ["Cluttered", "Stuck", "Parked", "Archived", "Undo 12s"];
const EDGE_KFS = [[B1, 300], [B2, 533], [B3, 765], [B4, 998], [B5, 1230], [END, 1230]];

const Ribbon: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const [edgeX] = track(EDGE_KFS, frame);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* WAVE D1 FIX (2026-12-17): blind viewer called this plate "tiny ... easy to miss"
          and flagged "Innlandet" as an unexplained regional name. Enlarged, bordered in the
          accent colour so it reads as a tag (not background chrome), and reworded to a plain
          country name — still visible from the very first beat, not only here. */}
      <Arrive at={B1 + 4} kind="wipe" box={{ x: 40, y: TRACK_Y - 44, w: 250, h: 80 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 40,
            top: TRACK_Y - 44,
            width: 250,
            height: 80,
            background: P.card,
            border: `2px solid ${P.accentEdge}`,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
            padding: "11px 14px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: 1.2, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.3 }}>
            Map CRM for 6 towns in Norway
          </div>
        </div>
      </Arrive>

      {/* base track + filled progress */}
      <div style={{ position: "absolute", left: TRACK_X0, top: TRACK_Y - 2, width: 1230 - TRACK_X0 + 10, height: 4, background: P.border }} />
      <div style={{ position: "absolute", left: TRACK_X0, top: TRACK_Y - 2, width: Math.max(0, edgeX - TRACK_X0), height: 4, background: P.accent }} />

      {STX.map((x, i) => {
        const at = BS[i];
        const lit = frame >= at;
        return (
          <React.Fragment key={i}>
            <Arrive at={at + 6} kind="punch" box={{ x: x - 11, y: TRACK_Y - 11, w: 22, h: 22 }}>
              <div
                style={{
                  position: "absolute",
                  left: x - 11,
                  top: TRACK_Y - 11,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  background: lit ? (i === 4 ? P.danger : P.accent) : P.card,
                  border: `2px solid ${lit ? (i === 4 ? P.dangerEdge : P.accentEdge) : P.border}`,
                }}
              />
            </Arrive>
            <Arrive at={at + 10} kind="rise" box={{ x: x - 60, y: TRACK_Y + 16, w: 120, h: 24 }}>
              <div
                style={{
                  position: "absolute",
                  left: x - 60,
                  top: TRACK_Y + 16,
                  width: 120,
                  textAlign: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: lit ? P.ink : P.muted,
                }}
              >
                {LABELS[i]}
              </div>
            </Arrive>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** WAVE D1 FIX (2026-12-17): blind viewer named two problems here — (a) the line says
 * "into a bin OR a 'maybe later' pile" but only one destination ever appeared on screen,
 * and (b) the log was jargon ("conveyor.mjs", "generation skipped") with no plain gloss,
 * so a general viewer couldn't tell what a "conveyor" is. ParkChoice shows both real
 * destinations named in the sentence, with the one this run takes lit up; the renamed
 * log below drops the jargon words and no longer leaks "undo window: 12s" (that fact
 * belongs to b5's narration line, not here). */
const ParkChoice: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (cut(frame, B3, B4) !== 1) return null;
  return (
    <Arrive at={B3 + 4} kind="wipe" box={{ x: 150, y: 70, w: 980, h: 64 }} dur={0.4}>
      <div style={{ position: "absolute", left: 150, top: 70, width: 980, height: 64, display: "flex", gap: 16, fontFamily }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 22px",
            background: P.accent,
            border: `2px solid ${P.accentEdge}`,
            borderRadius: 6,
            boxSizing: "border-box",
          }}
        >
          <span style={{ fontSize: 26 }}>🗑️</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: "#ffffff" }}>BIN — gone from view</span>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 22px",
            background: P.card,
            border: `2px solid ${P.border}`,
            borderRadius: 6,
            boxSizing: "border-box",
            opacity: 0.6,
          }}
        >
          <span style={{ fontSize: 26 }}>🕐</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: P.muted }}>or MAYBE LATER — parked, not gone</span>
        </div>
      </div>
    </Arrive>
  );
};

/** b3 — the park action firing, built from solution_en/result_en (no public VPS log exists). */
const ParkLog: React.FC = () => {
  const frame = useCurrentFrame();
  if (cut(frame, B3, B4) !== 1) return null;
  return (
    <LogWindow
      title="park-firm.mjs"
      from={B3 + 10}
      every={22}
      opacity={1}
      fontSize={24}
      win={{ x: 150, y: 150, w: 980, h: 400 }}
      lines={[
        { t: "1", text: "firm #214 -> PARKED (bin)", tone: "accent" },
        { t: "2", text: "out of: list, map, counts", tone: "ink" },
        { t: "3", text: "queued letter 1 -> cancelled", tone: "danger" },
        { t: "4", text: "future auto-contact -> skipped", tone: "muted" },
        { t: "5", text: "firm record: kept, just hidden", tone: "ink" },
        { t: "6", text: "nothing deleted - just set aside", tone: "success" },
      ]}
    />
  );
};

/** b4 — the analogy: an inbox you can never clear vs. one you can archive. */
const ArchiveMetaphor: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (cut(frame, B4, B5) !== 1) return null;
  const chips = ["Firm A", "Firm B", "Firm C", "Firm D"];
  return (
    <div style={{ position: "absolute", left: 40, top: 70, width: 1200, height: 510 }}>
      <Arrive at={B4 + 8} kind="wipe" box={{ x: 0, y: 0, w: 560, h: 440 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 560,
            height: 440,
            background: P.dangerBg,
            border: `2px solid ${P.dangerEdge}`,
            borderRadius: 6,
            padding: 28,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: P.danger }}>📥 INBOX, forever</div>
          <div style={{ marginTop: 10, fontSize: 16, fontWeight: 600, color: P.muted }}>
            Every firm I ever looked at, still sitting here
          </div>
          {chips.map((c) => (
            <div
              key={c}
              style={{
                marginTop: 20,
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 20,
                fontWeight: 700,
                color: P.ink,
              }}
            >
              <span style={{ width: 12, height: 12, borderRadius: 6, background: P.danger, display: "inline-block" }} />
              {c} — stuck in view
            </div>
          ))}
        </div>
      </Arrive>

      <Arrive at={B4 + 30} kind="punch" box={{ x: 580, y: 190, w: 100, h: 60 }}>
        <div style={{ position: "absolute", left: 580, top: 190, fontSize: 56, color: P.muted }}>→</div>
      </Arrive>

      <Arrive at={B4 + 45} kind="wipe" box={{ x: 700, y: 0, w: 500, h: 440 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 0,
            width: 500,
            height: 440,
            background: P.successBg,
            border: `2px solid ${P.successEdge}`,
            borderRadius: 6,
            padding: 28,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: P.success }}>📤 ARCHIVED</div>
          <div style={{ marginTop: 20, fontSize: 20, fontWeight: 700, color: P.ink, lineHeight: 1.6 }}>
            Out of the list, the map,
            <br />
            the counts — one click.
          </div>
          <div style={{ marginTop: 24, fontSize: 16, fontWeight: 600, color: P.muted, lineHeight: 1.5 }}>
            It still exists — it just stops nagging the pipeline.
          </div>
        </div>
      </Arrive>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the clutter, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Dead leads clutter everything",
          tags: ["Same list", "Same map", "Same counts", "No way to hide them"],
        }}
      />

      {/* b2 — stuck, nagging the pipeline — over the features hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "No way to set one aside",
          line2: "it just kept nagging the pipeline",
          keywords: ["nagging", "pipeline"],
        }}
      />

      {/* b3 — the choice first (bin vs maybe-later), then the park action running */}
      <ParkChoice />
      <ParkLog />

      {/* b4 — the analogy, drawn */}
      <ArchiveMetaphor />

      {/* b5 — the result: holds to the end */}
      <MotionInsert
        effect="statusFocus"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "What happens after the click",
          claims: [
            { text: "Anything queued stops immediately", verdict: "yes" },
            { text: "A misclick becomes permanent", verdict: "no" },
            { text: "12 seconds to undo it", verdict: "yes" },
          ],
        }}
      />

      <Ribbon />
    </AbsoluteFill>
  );
};

export const FeatureKlientLetsYouParkK33: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
