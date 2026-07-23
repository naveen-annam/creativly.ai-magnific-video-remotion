import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from "remotion";
import {FONT_FAMILY, clamped, fadeWindow} from "../helpers";
import {FONT, PALETTE, VIDEO_HEIGHT, VIDEO_WIDTH} from "../tokens";

// =============================================================================
//  Scene 06 — Neon V-beams converge through "transforms" → "into" → flash
//  to white M.
//
//  Source corpus (segment_005.mp4, 5fps dense-v2 frames f001..f025):
//    f001  Remotion 0   "transforms"; chevron pair, narrow apex tucked above
//                       and below the text — narrow leg spread (~250 px)
//    f004  Remotion 18  "transforms" still; structure essentially static
//    f005  Remotion 24  "into" already swapped (hard cut between 18 and 24)
//    f008  Remotion 42  "into"; legs noticeably wider (~500 px spread)
//    f010  Remotion 54  "into"; legs near vertical, reaching screen edges
//    f011  Remotion 60  HUGE dark M filling the frame on off-white
//                       (flash hit immediately before this)
//    f012  Remotion 66  M shrinking — slamming down from huge to ~3x rest
//    f013  Remotion 72  Small dark M settled on off-white
//    f015+ Remotion 84+ Hold the small monogram (Scene 07 takes over the
//                       same frame ahead of the lockup reveal)
//
//  Design intent (Gemini fidelity review, refined per per-frame inspection):
//    • The verbs cut hard at frame ~21 — no crossfade, just a 1-frame swap.
//    • V-beam apex Y-positions stay near-static from 0..24, then accelerate
//      outward (apex pushes off screen, spread balloons) from 24..58.
//    • White flash peaks at frame 58, blowing through the frame.
//    • Big-M lands at frame 60 already huge, slams down to rest by frame 72.
// =============================================================================

const TRANSFORMS_OUT = 21;
const INTO_IN = TRANSFORMS_OUT;
const FLASH_PEAK = 58;
const M_IN = 60;

export const Scene06Transforms: React.FC = () => {
  const frame = useCurrentFrame();
  // Hold full opacity end-to-end. Scene 05 already fades out into our
  // dark background, and Scene 07 takes over the same off-white M frame,
  // so we don't need an in/out fade.
  const sceneOpacity = 1;

  // The neon structure: two opposing chevrons with apexes tucked just
  // above and just below the centered text. The apex Y values stay
  // near-static throughout — what changes is the leg SPREAD: at rest the
  // legs are near-vertical reaching x=cx±250 at the top edge, by the
  // flash peak they reach the corners (x=cx±960) and beyond.
  //
  // Source ground truth (1080p):
  //   f001..f005 (Remotion 0..24)  apex y_top≈290, y_bot≈790, spread≈260
  //   f008      (Remotion 42)      apex y_top≈220, y_bot≈860, spread≈580
  //   f010      (Remotion 54)      apex y_top≈180, y_bot≈900, spread≈900
  //   f011      (Remotion 60)      apex offscreen — flash hit
  const topApexY = interpolate(
    frame,
    [0, 24, 42, 54, FLASH_PEAK],
    [290, 280, 200, 130, 30],
    {...clamped, easing: Easing.bezier(0.55, 0, 0.85, 0.3)},
  );
  const botApexY = interpolate(
    frame,
    [0, 24, 42, 54, FLASH_PEAK],
    [790, 800, 880, 950, 1050],
    {...clamped, easing: Easing.bezier(0.55, 0, 0.85, 0.3)},
  );
  const legSpread = interpolate(
    frame,
    [0, 24, 42, 54, FLASH_PEAK],
    [330, 380, 640, 940, 1300],
    {...clamped, easing: Easing.bezier(0.55, 0, 0.85, 0.3)},
  );

  // Background hard-cuts to off-white on the flash peak. Plus-lighter on the
  // overlay (below) means the neon burns up to white over the [PEAK-4, PEAK]
  // interval — once the bg has switched, the white *is* the flash, so we
  // don't need to keep tinting the M with the overlay.
  const showWhite = frame >= FLASH_PEAK;

  // Brief, sharp flash that ramps in only over a 3-frame burst right
  // before the peak — no decay needed because the background takes over
  // as pure white at the peak.
  const flashOpacity = showWhite
    ? 0
    : interpolate(frame, [FLASH_PEAK - 3, FLASH_PEAK], [0, 1], clamped);

  // Verb timing — pure cuts (no crossfade) per Gemini's "1-frame hard cut"
  // call. Tiny scale slam adds the kinetic snap without a fade.
  const showTransforms = frame >= 0 && frame < TRANSFORMS_OUT;
  const showInto = frame >= INTO_IN && frame < FLASH_PEAK;

  const transformsScale = interpolate(frame, [0, 10], [1.18, 1], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const intoScale = interpolate(frame, [INTO_IN, INTO_IN + 10], [1.18, 1], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        background: showWhite ? PALETTE.paper : PALETTE.oxbloodDeep,
      }}
    >
      {!showWhite && (
        <NeonChevrons topApexY={topApexY} botApexY={botApexY} spread={legSpread} />
      )}
      {!showWhite && (
        <AbsoluteFill
          style={{display: "flex", alignItems: "center", justifyContent: "center"}}
        >
          {showTransforms && (
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: FONT.bold,
                fontSize: 78,
                color: PALETTE.white,
                letterSpacing: -2,
                transform: `scale(${transformsScale})`,
              }}
            >
              transforms
            </div>
          )}
          {showInto && (
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: FONT.bold,
                fontSize: 78,
                color: PALETTE.white,
                letterSpacing: -2,
                transform: `scale(${intoScale})`,
              }}
            >
              into
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* === Post-flash: dark M slam on off-white === */}
      {showWhite && <MIcon frame={frame - M_IN} />}

      {/* white flash overlay — additive blend so it burns through the neon
           highlights instead of muddying them with a passive crossfade. */}
      <AbsoluteFill
        style={{
          background: "#ffffff",
          opacity: flashOpacity,
          mixBlendMode: "plus-lighter",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
//  NeonChevrons — two opposing chevrons (top apex points DOWN, bottom apex
//  points UP) with a clear gap between them where the centered text sits.
//  Each chevron has two legs anchored at the screen edge (top or bottom)
//  meeting at the apex. As `spread` grows, the legs splay outward; once
//  spread > VIDEO_WIDTH/2 they reach past the edges of the frame so we
//  only see them as diagonal streaks crossing through the corners.
//
//  Layered glow vocabulary (matches Scene 05 scaled up):
//    • outer halo  (strokeWidth 80, big blur)  → soft pink bloom
//    • mid pink    (strokeWidth 22, light blur)→ saturated stroke
//    • hot core    (strokeWidth 4,  no blur)   → white-pink filament
// -----------------------------------------------------------------------------
const NeonChevrons: React.FC<{
  topApexY: number;
  botApexY: number;
  spread: number;
}> = ({topApexY, botApexY, spread}) => {
  const cx = VIDEO_WIDTH / 2;
  // Source aesthetic: the "lines" read as soft volumetric light flares
  // rather than crisp strokes. We layer a wide atmospheric bloom + an
  // intense halo + a thinner mid stroke + a barely-visible hot core.
  // As the structure expands toward the frame edges we dim the bloom and
  // halo so the screen doesn't flush pink — the diagonals stay readable
  // through the mid stroke.
  const t = Math.max(0, Math.min(1, (spread - 380) / 500));
  const coreOpacity = 0.55 - t * 0.35;
  const midOpacity = 0.95 - t * 0.5;
  const haloOpacity = Math.max(0.0, 0.85 - t * 0.78);
  // Bloom is the BIG soft bg wash — it must die off completely before the
  // structure overshoots, otherwise the whole frame flushes pink.
  const bloomOpacity = Math.max(0, 0.7 - t * 0.85);

  return (
    <svg
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      viewBox={`0 0 ${VIDEO_WIDTH} ${VIDEO_HEIGHT}`}
      style={{position: "absolute", inset: 0}}
    >
      <defs>
        {/* Outer atmospheric bloom — very wide. Bathes the bg in a soft
             pink wash like the source. */}
        <filter id="neon-bloom-6" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="130" />
        </filter>
        {/* Inner halo bloom — wide, intense. The radiant glow that reads
             as the neon's heat. */}
        <filter id="neon-halo-6" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="58" />
        </filter>
        {/* Mid layer — moderate blur. Gives the strokes their soft edge. */}
        <filter id="neon-mid-6" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {/* === TOP chevron — apex points DOWN, sits above the text === */}
      {/* atmospheric bloom (very wide, dies out before overshoot) */}
      {bloomOpacity > 0 && (
        <>
          <line x1={cx - spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={140} filter="url(#neon-bloom-6)" opacity={bloomOpacity} />
          <line x1={cx + spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={140} filter="url(#neon-bloom-6)" opacity={bloomOpacity} />
        </>
      )}
      <line x1={cx - spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={80} filter="url(#neon-halo-6)" opacity={haloOpacity} />
      <line x1={cx + spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={80} filter="url(#neon-halo-6)" opacity={haloOpacity} />
      <line x1={cx - spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={30} filter="url(#neon-mid-6)" opacity={midOpacity} />
      <line x1={cx + spread} y1={0} x2={cx} y2={topApexY} stroke={PALETTE.hotPink} strokeWidth={30} filter="url(#neon-mid-6)" opacity={midOpacity} />
      <line x1={cx - spread} y1={0} x2={cx} y2={topApexY} stroke="#ffe9f3" strokeWidth={10} filter="url(#neon-mid-6)" opacity={coreOpacity} />
      <line x1={cx + spread} y1={0} x2={cx} y2={topApexY} stroke="#ffe9f3" strokeWidth={10} filter="url(#neon-mid-6)" opacity={coreOpacity} />
      {/* === BOTTOM chevron — apex points UP, sits below the text === */}
      {bloomOpacity > 0 && (
        <>
          <line x1={cx - spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={140} filter="url(#neon-bloom-6)" opacity={bloomOpacity} />
          <line x1={cx + spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={140} filter="url(#neon-bloom-6)" opacity={bloomOpacity} />
        </>
      )}
      <line x1={cx - spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={80} filter="url(#neon-halo-6)" opacity={haloOpacity} />
      <line x1={cx + spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={80} filter="url(#neon-halo-6)" opacity={haloOpacity} />
      <line x1={cx - spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={30} filter="url(#neon-mid-6)" opacity={midOpacity} />
      <line x1={cx + spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke={PALETTE.hotPink} strokeWidth={30} filter="url(#neon-mid-6)" opacity={midOpacity} />
      <line x1={cx - spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke="#ffe9f3" strokeWidth={10} filter="url(#neon-mid-6)" opacity={coreOpacity} />
      <line x1={cx + spread} y1={VIDEO_HEIGHT} x2={cx} y2={botApexY} stroke="#ffe9f3" strokeWidth={10} filter="url(#neon-mid-6)" opacity={coreOpacity} />
    </svg>
  );
};

// -----------------------------------------------------------------------------
//  MIcon — the dark Magnific monogram. Born huge at the flash peak (the
//  expanding chevrons' negative space "becomes" the M) then slams down
//  to its rest size with an expoOut deceleration. Holds at rest until the
//  scene hands off to Scene 07.
//
//  Source: f011 shows the M filling ~85% of the vertical, f013 shows it
//  small (~10% vertical). We travel scale 7 → 1 in a single 12-frame beat.
// -----------------------------------------------------------------------------
const MIcon: React.FC<{frame: number}> = ({frame}) => {
  // Source pacing (Remotion-relative offsets from M_IN=60):
  //   f011 (Δ=0)   M huge (~scale 9-10 since the rest size is now 86px)
  //   f012 (Δ=6)   M ~scale 4 (mid-shrink — needs to be readable here)
  //   f013 (Δ=12)  M settled at rest (scale 1)
  // The rest M is 86x86, so at scale 10 it's 860x860 — fills ~80% of the
  // 1080-tall frame, matching source f011's dominant presence.
  const scale = interpolate(frame, [0, 14], [10, 1], {
    ...clamped,
    easing: Easing.bezier(0.33, 0.05, 0.4, 1),
  });
  // Tiny settle shake — overshoots once and locks. Adds physical weight.
  const settle = interpolate(frame, [14, 20, 26], [0, -0.025, 0], clamped);
  const finalScale = scale + settle;

  return (
    <AbsoluteFill
      style={{display: "flex", alignItems: "center", justifyContent: "center"}}
    >
      <div style={{transform: `scale(${finalScale})`, transformOrigin: "center"}}>
        <MMonogram size={86} color={PALETTE.ink} />
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
//  MMonogram — pure SVG, reusable. Two trapezoidal pillars that lean
//  inward at the top, with a sharp triangular V cleft punched out of the
//  top middle. Matches the source f013..f018 silhouette.
// -----------------------------------------------------------------------------
export const MMonogram: React.FC<{size: number; color: string}> = ({size, color}) => {
  // Reuses the canonical monogram path from Scene 07's lockup for visual
  // continuity across the flash hand-off. Two trapezoidal pillars with
  // a deep central V cleft + a small inverted V at the baseline.
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display: "block"}}>
      <path
        d="M 0 100 L 10 0 L 34 0 L 50 50 L 66 0 L 90 0 L 100 100 L 62 100 L 50 92 L 38 100 Z"
        fill={color}
      />
    </svg>
  );
};
