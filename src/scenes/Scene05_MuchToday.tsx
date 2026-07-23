import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {FONT_FAMILY, bezier, clamped} from "../helpers";
import {FONT, MOTION, PALETTE, VIDEO_HEIGHT, VIDEO_WIDTH} from "../tokens";

// =============================================================================
//  Scene 05 — "MUCH BIGGER" cloud-jumping → optical zoom-through → "today" / "Freepik"
//
//  Source segment_004 (5s @ 30fps in the source = 25 dense-v2 frames; we map
//  Remotion frame ≈ 6·(N − 1)).
//
//  Frame map:
//   src f001..f013 (Remotion 0..72)   — cloud-jump, MUCH/BIGGER locked
//   src f014..f015 (72..90)           — extreme zoom-through + motion blur
//   src f016..f018 (90..108)          — dark oxblood, "today" arrives, no V yet
//   src f019..f021 (108..126)         — "today" with chevron V-beams growing
//   src f022..f025 (126..150)         — "Freepik" with full V-beams locked
//
//  Implementation:
//   - figure_leap.mp4 (Veo 3.1 Fast) is the cloud-jump bed (slow-mo woman
//     leaping between pink cotton-candy cloud platforms).
//   - The zoom punch scales+blurs the entire video plate while MUCH/BIGGER
//     text exits and the dark plate fades in.
//   - The dark plate uses paper-cream text on PALETTE.oxblood (#260306).
//   - V-beams render as two SVG chevrons whose apex tips point inward (top
//     chevron apex points down; bottom chevron apex points up). Arms extend
//     outward to the screen corners. Layered glow.
// =============================================================================

const PHASE_JUMP_END = 72;     // f013 — last cloud-jump frame
const PHASE_ZOOM_END = 90;     // f015 — zoom impact lands
const PHASE_TODAY_END = 126;   // f021 — today exits
// 126..150 — Freepik

export const Scene05MuchToday: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill style={{background: PALETTE.oxblood}}>
      {/* Cloud-jump + zoom-through — full Veo plate scaled/blurred during punch */}
      {frame < PHASE_ZOOM_END + 4 && <CloudJump frame={frame} />}
      {/* Dark lockup — fades in mid-zoom */}
      {frame >= PHASE_ZOOM_END - 8 && <DarkLockup frame={frame} fps={fps} />}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
//  CloudJump — Veo MP4 + MUCH/BIGGER lock-off type, with violent zoom-through
//  punch starting at PHASE_JUMP_END.
// -----------------------------------------------------------------------------
const CloudJump: React.FC<{frame: number}> = ({frame}) => {
  // Zoom-through window
  const zoomLocal = frame - PHASE_JUMP_END;
  const inZoom = zoomLocal > 0;

  // Massive expo-in scale during the punch (1 → 22 over 18 frames)
  const zoomScale = inZoom
    ? interpolate(zoomLocal, [0, 18], [1, 22], {
        ...clamped,
        easing: bezier(MOTION.expoIn),
      })
    : 1;
  // Heavy blur ramp (motion blur fake)
  const zoomBlur = inZoom
    ? interpolate(zoomLocal, [0, 14, 18], [0, 16, 28], clamped)
    : 0;
  // Plate fades to white-out then transparent so the dark lockup can land
  const plateOpacity = inZoom
    ? interpolate(zoomLocal, [4, 14, 18], [1, 0.75, 0], clamped)
    : 1;
  // Brightness pop right at impact (camera flying past a sun)
  const brightness = inZoom
    ? interpolate(zoomLocal, [0, 8, 14, 18], [1, 1.18, 1.55, 1.0], clamped)
    : 1;
  // Slight saturation desaturate at peak speed
  const saturation = inZoom
    ? interpolate(zoomLocal, [4, 14], [1, 0.6], clamped)
    : 1;

  // Type behavior — locked through f013, then exits with the zoom: scale up
  // slightly + lift toward edges + fade out, simulating the camera passing
  // through the typographic frame.
  const typeLocal = frame - PHASE_JUMP_END;
  const typeScale = inZoom
    ? interpolate(typeLocal, [0, 14], [1, 1.6], {
        ...clamped,
        easing: bezier(MOTION.expoIn),
      })
    : 1;
  const typeOpacity = inZoom
    ? interpolate(typeLocal, [0, 6, 12], [1, 1, 0], clamped)
    : 1;

  // Subtle aerial drift on the video plate during the slow-mo phase
  const drift = Math.sin(frame * 0.04) * 4;

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      {/* Veo cloud-jump video plate — scaled + blurred during zoom punch */}
      <AbsoluteFill
        style={{
          opacity: plateOpacity,
          transform: `scale(${zoomScale}) translate(0px, ${drift}px)`,
          filter: `blur(${zoomBlur}px) brightness(${brightness}) saturate(${saturation})`,
          transformOrigin: "50% 56%", // figure tends to track lower-mid; punch through her
          willChange: "transform, filter, opacity",
        }}
      >
        <OffthreadVideo
          src={staticFile("aigen/scene05/figure_leap.mp4")}
          startFrom={0}
          // Keep playback rate normal; Veo already renders slow-mo aesthetic
          style={{width: "100%", height: "100%", objectFit: "cover"}}
          muted
        />
      </AbsoluteFill>

      {/* Radial whitewash that flares during peak punch (sells the camera-burst feel) */}
      {inZoom && (
        <AbsoluteFill
          style={{
            opacity: interpolate(zoomLocal, [4, 12, 18], [0, 0.55, 0], clamped),
            background:
              "radial-gradient(circle at 50% 56%, rgba(255,235,250,0.95) 0%, rgba(255,200,230,0.4) 28%, rgba(255,255,255,0) 60%)",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {/* TOP type — "MUCH" — locked in during slow-mo, exits during zoom */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 260,
          color: PALETTE.white,
          letterSpacing: -8,
          lineHeight: 0.92,
          textShadow: "0 6px 32px rgba(0,0,0,0.42)",
          opacity: typeOpacity,
          transform: `translateY(${inZoom ? -60 * (1 - typeOpacity) : 0}px) scale(${typeScale})`,
          transformOrigin: "50% 0%",
          willChange: "transform, opacity",
        }}
      >
        MUCH
      </div>

      {/* BOTTOM type — "BIGGER" — same lock + exit */}
      <div
        style={{
          position: "absolute",
          bottom: 30,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 260,
          color: PALETTE.white,
          letterSpacing: -8,
          lineHeight: 0.92,
          textShadow: "0 6px 32px rgba(0,0,0,0.42)",
          opacity: typeOpacity,
          transform: `translateY(${inZoom ? 60 * (1 - typeOpacity) : 0}px) scale(${typeScale})`,
          transformOrigin: "50% 100%",
          willChange: "transform, opacity",
        }}
      >
        BIGGER
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
//  DarkLockup — oxblood plate, paper-cream text, neon V-beams.
//  Two phases: "today" (PHASE_ZOOM_END..PHASE_TODAY_END) → "Freepik" (..end).
// -----------------------------------------------------------------------------
const DarkLockup: React.FC<{frame: number; fps: number}> = ({frame}) => {
  // Local frame inside the dark phase. Negative = pre-arrival (during zoom).
  const local = frame - PHASE_ZOOM_END;

  // Plate fade-in: arrives during the last few zoom frames so it's already
  // dominant when the zoom dissipates.
  const plateOpacity = interpolate(local, [-8, 0, 4], [0, 0.7, 1], clamped);

  // Phase split: today vs Freepik. PHASE_TODAY_END − PHASE_ZOOM_END = 36 frames
  // for "today", then 24 frames for "Freepik".
  const todayLocal = local; // 0..36
  const freepikLocal = frame - PHASE_TODAY_END; // 0..24
  const inFreepik = frame >= PHASE_TODAY_END;

  // ── Text behavior ──────────────────────────────────────────────────────────
  // "today" appears with a soft scale-down from 1.6 → 1.0 (text-slam) once the
  // dark plate is fully lit. Hard-cuts at PHASE_TODAY_END.
  const todayOpacity = interpolate(todayLocal, [0, 4, 32, 36], [0, 1, 1, 0], clamped);
  const todayScale = interpolate(todayLocal, [0, 14], [1.55, 1], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // "Freepik" hard-cuts in at PHASE_TODAY_END (instantaneous, like a snap).
  const freepikOpacity = freepikLocal >= 0 ? 1 : 0;
  const freepikScale = interpolate(freepikLocal, [0, 14], [1.32, 1], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // ── V-beam progression ───────────────────────────────────────────────────
  // While "today" is on screen, beams are tiny apex hints (faint glow, small
  // scale near apex tip). At the "Freepik" cut they snap to full extension.
  // The source shows: f016..f017 nothing → f018 nascent dot → f019..f020
  // visible little chevrons → f021 reaching toward edges → f022..f025 full.
  // We map: today 0..14 nothing, 14..36 grow from 0.06 → 0.55. Freepik
  // 0..14 grow 0.55 → 1.0 with a snappy back-out.
  let beamScale = 0;
  let beamGlow = 0;
  if (!inFreepik) {
    // During today: chevrons grow from 0 → ~0.7 by end of phase. The first
    // 8 frames stay invisible (matches source f016/f017 — pure oxblood).
    beamScale = interpolate(todayLocal, [8, 18, 36], [0.0, 0.32, 0.72], clamped);
    beamGlow = interpolate(todayLocal, [8, 18, 36], [0.0, 0.55, 0.85], clamped);
  } else {
    // Freepik: snap to full extension with a back-out feel.
    beamScale = interpolate(freepikLocal, [0, 10], [0.72, 1.0], {
      ...clamped,
      easing: Easing.bezier(0.18, 0.84, 0.3, 1),
    });
    beamGlow = interpolate(freepikLocal, [0, 8], [0.9, 1.0], clamped);
  }

  return (
    <AbsoluteFill style={{opacity: plateOpacity, background: PALETTE.oxblood}}>
      <VBeam y="top" scale={beamScale} glow={beamGlow} />
      <VBeam y="bottom" scale={beamScale} glow={beamGlow} />

      {/* Text layer — perfect center */}
      <AbsoluteFill
        style={{display: "flex", alignItems: "center", justifyContent: "center"}}
      >
        {/* today */}
        <div
          style={{
            position: "absolute",
            fontFamily: FONT_FAMILY,
            fontWeight: FONT.bold,
            fontSize: 88,
            color: PALETTE.paper,
            letterSpacing: -2,
            opacity: todayOpacity,
            transform: `scale(${todayScale})`,
            willChange: "transform, opacity",
          }}
        >
          today
        </div>
        {/* Freepik */}
        {inFreepik && (
          <div
            style={{
              position: "absolute",
              fontFamily: FONT_FAMILY,
              fontWeight: FONT.semibold,
              fontSize: 116,
              color: PALETTE.paper,
              letterSpacing: -3,
              opacity: freepikOpacity,
              transform: `scale(${freepikScale})`,
              willChange: "transform, opacity",
            }}
          >
            Freepik
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
//  V-beam — chevron whose apex tip points inward (toward text).
//
//  Source structure (sampled from f021..f025):
//   - Top chevron: apex at ~ (cx, 0.36·H) — points DOWN. Two arms diverge
//     UPWARD-OUTWARD to the top edge at x = cx ± spread.
//   - Bottom chevron: apex at ~ (cx, 0.64·H) — points UP. Arms diverge
//     DOWNWARD-OUTWARD to the bottom edge.
//
//   Together they form an "X-with-a-gap" (hourglass-with-a-throat) where the
//   text sits in the gap between the two apex tips. Glow is hot magenta with
//   a strong bloom halo and a hot-white core line.
// -----------------------------------------------------------------------------
const VBeam: React.FC<{y: "top" | "bottom"; scale: number; glow: number}> = ({
  y,
  scale,
  glow,
}) => {
  if (glow <= 0.001) return null;
  const isTop = y === "top";
  const cx = VIDEO_WIDTH / 2;
  // Apex Y — sampled from source frames f021..f025.
  // Top apex sits ~37% from top; bottom apex ~63%. Apex tips face inward.
  const apexY = isTop ? VIDEO_HEIGHT * 0.37 : VIDEO_HEIGHT * 0.63;
  // Lines reach near the screen edges; ~3% inset preserves the soft halo.
  const yEdge = isTop ? VIDEO_HEIGHT * 0.03 : VIDEO_HEIGHT * 0.97;
  const spread = 540; // px each side of center at the line endpoints

  return (
    <svg
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      viewBox={`0 0 ${VIDEO_WIDTH} ${VIDEO_HEIGHT}`}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    >
      <defs>
        <filter id={`glow-${y}-far`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="44" />
        </filter>
        <filter id={`glow-${y}-near`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <g
        style={{
          opacity: glow,
          transform: `scale(${scale})`,
          transformOrigin: `${cx}px ${apexY}px`,
        }}
      >
        {/* Apex halo — soft radial bloom at the inner tip (matches source glow ball) */}
        <circle cx={cx} cy={apexY} r={56} fill={PALETTE.hotPink} filter={`url(#glow-${y}-far)`} opacity={0.7} />
        <circle cx={cx} cy={apexY} r={26} fill={PALETTE.hotPink} filter={`url(#glow-${y}-near)`} opacity={0.85} />

        {/* Outermost soft halo — broad pink bloom */}
        <line
          x1={cx - spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={120}
          filter={`url(#glow-${y}-far)`}
          opacity={0.55}
        />
        <line
          x1={cx + spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={120}
          filter={`url(#glow-${y}-far)`}
          opacity={0.55}
        />
        {/* Mid bloom */}
        <line
          x1={cx - spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={42}
          filter={`url(#glow-${y}-near)`}
          opacity={0.85}
        />
        <line
          x1={cx + spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={42}
          filter={`url(#glow-${y}-near)`}
          opacity={0.85}
        />
        {/* Sharp magenta line */}
        <line
          x1={cx - spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={10}
          opacity={0.96}
        />
        <line
          x1={cx + spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke={PALETTE.hotPink}
          strokeWidth={10}
          opacity={0.96}
        />
        {/* Hot core */}
        <line
          x1={cx - spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke="#ffe9f3"
          strokeWidth={3}
        />
        <line
          x1={cx + spread}
          y1={yEdge}
          x2={cx}
          y2={apexY}
          stroke="#ffe9f3"
          strokeWidth={3}
        />
      </g>
    </svg>
  );
};
