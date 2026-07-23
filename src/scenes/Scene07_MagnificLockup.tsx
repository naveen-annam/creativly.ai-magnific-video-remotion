import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {FONT_FAMILY, bezier, clamped, fadeWindow} from "../helpers";
import {MOTION, PALETTE} from "../tokens";

// =============================================================================
//  Scene 07 — Magnific lockup (M monogram + "Magnific" wordmark on paper bg)
//
//  Source: seg006_tail (12 dense-v2 frames @ ~10fps over 1.231s). All twelve
//  frames are an IDENTICAL static hold of the final lockup — meaning the
//  brand-name reveal must happen quickly at the head of this Remotion scene,
//  with the rest of the 150-frame budget devoted to a long, calm hold.
//
//  Beats (150 frames @30fps):
//    0–4     M monogram alone, centered (carry-over from Scene 06's flash)
//    4–24    "Magnific" wordmark width-clip reveal — the flex container
//            auto-recenters as the wordmark unspools, so the M visually
//            slides leftward as the wordmark grows rightward
//    24–145  long hold of the final lockup (matches what the source shows)
//    145–150 fade out to the next composition's background
//
//  Geometry — derived from per-pixel analysis of the 1920×1080 source frame,
//  cross-checked against Gemini's vision-model breakdown:
//    • M monogram: 86×86px, two trapezoidal pillars whose outer edges lean
//      inward ~10% from vertical, deep central V plunging to mid-height,
//      tiny "feet" notch at the baseline (see SVG path comment below)
//    • Wordmark: Inter weight 700 at fontSize 78, letterSpacing -2.4
//    • Gap M→wordmark: 32px (sits a hair tighter than the source for visual
//      balance against Inter's heavier 'M' shoulder vs Magnific's actual logo)
//    • Background: PALETTE.paper (#f4f0e8 — sampled from frame_29)
//    • Ink: PALETTE.ink (#240a14 — the dark wordmark colour)
// =============================================================================

const WORD_FINAL_WIDTH = 420; // px — measured width of "Magnific" at fontSize 78, ls -2.5

export const Scene07MagnificLockup: React.FC = () => {
  const frame = useCurrentFrame();
  // No fade-in — Scene 06 ends on the same off-white paper bg with the M icon
  // already centered. We want a continuous lockup, so the first frame of
  // Scene 07 must already be at full opacity. Only fade-out at the very end
  // to soften the cut to whatever follows.
  const sceneOpacity = fadeWindow(frame, -10, -8, 145, 150);

  // Wordmark reveal progress — the mask widens from 0 to WORD_FINAL_WIDTH,
  // exposing "Magnific" left-to-right. Because the surrounding flex container
  // is justify-center, the whole M+wordmark lockup auto-recenters as the mask
  // grows — so the M visually drifts left while the wordmark unspools to the
  // right. No explicit translateX needed.
  const wordReveal = interpolate(frame, [4, 24], [0, 1], {
    ...clamped,
    easing: bezier(MOTION.expoOut),
  });
  const wordWidth = interpolate(wordReveal, [0, 1], [0, WORD_FINAL_WIDTH]);

  return (
    <AbsoluteFill style={{background: PALETTE.paper, opacity: sceneOpacity}}>
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
          }}
        >
          {/* M monogram — two trapezoidal pillars whose outer edges lean
               inward ~10% (top corners 10/90, bottom 0/100), giving the mark
               its characteristic anchored stance. Pillar caps are flat
               (x=10→34 and x=66→90), interrupted by a deep central V whose
               apex sits at (50, 50). A small inverted V at (50, 92) between
               inner-bottom-corners (38 and 62) reads as the "feet" of the
               two legs sitting just slightly apart on the baseline.
               Drawn in a 100x100 viewBox. */}
          <svg
            width={86}
            height={86}
            viewBox="0 0 100 100"
            style={{flexShrink: 0, display: "block"}}
          >
            <path
              d="M 0 100 L 10 0 L 34 0 L 50 50 L 66 0 L 90 0 L 100 100 L 62 100 L 50 92 L 38 100 Z"
              fill={PALETTE.ink}
            />
          </svg>

          {/* The wordmark — width-clipped reveal: the mask widens from 0 to
               the wordmark's full width, exposing letters left-to-right. The
               inner text stays at translateX(0) so the letterforms emerge
               whole as the mask expands past each glyph (no chop, no slide). */}
          <div
            style={{
              overflow: "hidden",
              width: wordWidth,
              whiteSpace: "nowrap",
            }}
          >
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 700,
                fontSize: 78,
                color: PALETTE.ink,
                letterSpacing: -2.4,
                lineHeight: 1,
              }}
            >
              Magnific
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
