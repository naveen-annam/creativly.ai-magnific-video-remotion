import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {FONT_FAMILY, bezier, clamped, fadeWindow} from "../helpers";
import {FONT, MOTION, PALETTE, VIDEO_HEIGHT, VIDEO_WIDTH} from "../tokens";

// =============================================================================
//  Scene 04 — "that let you / REWRITE THE RULES / DREAM BIGGER"
//
//  Source frames (5fps dense-v2 → seg003/f001…f025; remotion frame ≈ 6·(N-1)):
//    f001-f005 (frame 0-24)   oxblood + magenta polygon + "that let you"
//                             carrying state from Scene 03; polygon rotates
//                             slowly, tooltips Sarah/Will pinned to vertices.
//    f006-f008 (frame 30-42)  polygon scales up violently, mask-revealing
//                             warm pink cloudscape underneath.
//    f009-f013 (frame 48-72)  REWRITE / THE RULES top-bottom, falling figure
//                             centered between, golden-hour pink clouds.
//    f014    (frame ~78-95)   smash zoom-blur cut (aggressive scale + blur).
//    f015-f025 (frame 100-150) DREAM / BIGGER on cool grey-white cloud sea
//                              with rocky peak in lower-center-right and a
//                              walking figure on the summit.
//
//  Asset plates (all Vertex AI Nano Banana 2 / Veo 3.1 Fast under
//  /public/aigen/scene04/):
//    - clouds_pink.{png,mp4}    16:9 surreal pink cloudscape, sunset glow UL
//    - mountain_peak.{png,mp4}  16:9 craggy peak rising from grey cloud sea
//    - falling_figure_alpha.png 9:16 figure mid-leap, alpha
//    - walking_figure_alpha.png 9:16 figure walking on rock, alpha
// =============================================================================

const VIDEO_PLATE_OK = true; // toggle if Veo plates are missing
const SCENE_DURATION = 150;

export const Scene04RewriteDream: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sceneOpacity = fadeWindow(frame, 0, 4, 144, SCENE_DURATION);

  // Polygon expand 30→48: violent expoIn, taking the inner area of the
  // viewport beyond viewport bounds. Source f005-f008 shows the polygon
  // accelerate hard. We hand off to the photographic cloud plate via a soft
  // alpha cross-fade so the mask reveal feels like a real lens punch-through.
  const polygonExpand = interpolate(frame, [28, 48], [1, 14], {
    ...clamped,
    easing: bezier(MOTION.expoIn),
  });
  const polygonOpacity = interpolate(frame, [0, 6, 36, 48], [0, 1, 1, 0], clamped);
  // Slow drift / breathing rotation in the holding window 0-30
  const polygonRot = interpolate(frame, [0, 30], [-0.6, 0.4], clamped);

  return (
    <AbsoluteFill style={{background: PALETTE.oxblood, opacity: sceneOpacity}}>
      {/* Phase 1: polygon + "that let you" — runs through the mask reveal. */}
      {frame < 56 && (
        <PolygonHero
          expandScale={polygonExpand}
          opacity={polygonOpacity}
          rotation={polygonRot}
          frame={frame}
        />
      )}

      {/* Phase 2: REWRITE THE RULES — clouds plate + figure + typography */}
      {frame >= 30 && frame < 114 && <RewriteScene frame={frame} fps={fps} />}

      {/* Phase 3+4: DREAM BIGGER — mountain plate + figure + typography */}
      {frame >= 100 && <DreamScene frame={frame} fps={fps} />}

      {/* Smash flash — split-second hot magenta-to-white wash that masks the
          cut between the two halves. Source uses motion blur; we add a tiny
          sympathetic flash for percussive punch. */}
      {frame >= 104 && frame <= 112 && (
        <AbsoluteFill
          style={{
            background: PALETTE.white,
            opacity: interpolate(frame, [104, 108, 112], [0, 0.55, 0], clamped),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// =============================================================================
//  PolygonHero — magenta quadrilateral scaling up violently to mask-reveal.
//  Inside the polygon path we PEEK the warm pink cloud plate so the mask feels
//  like a window, not a paint pour.
// =============================================================================
const PolygonHero: React.FC<{
  expandScale: number;
  opacity: number;
  rotation: number;
  frame: number;
}> = ({expandScale, opacity, rotation, frame}) => {
  // Vertices carried from Scene 03. They form an irregular quadrilateral.
  const v0 = {x: 1180, y: 110};
  const v1 = {x: 840, y: 1000};
  const v2 = {x: 700, y: 90};
  const v3 = {x: 1280, y: 940};

  const txtOpacity = interpolate(frame, [0, 6, 30, 38], [0, 1, 1, 0], clamped);
  const peekOpacity = interpolate(expandScale, [1.0, 1.4, 3.0], [0, 0.85, 1], clamped);

  const polyPoints = `${v0.x},${v0.y} ${v3.x},${v3.y} ${v1.x},${v1.y} ${v2.x},${v2.y}`;

  return (
    <AbsoluteFill style={{opacity}}>
      {/* Pink-cloud peek INSIDE the polygon — clip-path with the polygon
          coordinates. Translates % positions vs viewport. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${expandScale}) rotate(${rotation}deg)`,
          transformOrigin: "center center",
          clipPath: `polygon(${pctPoint(v0)}, ${pctPoint(v3)}, ${pctPoint(v1)}, ${pctPoint(v2)})`,
          opacity: peekOpacity,
        }}
      >
        {VIDEO_PLATE_OK ? (
          <OffthreadVideo
            src={staticFile("aigen/scene04/clouds_pink.mp4")}
            muted
            playbackRate={1}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Img
            src={staticFile("aigen/scene04/clouds_pink.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${expandScale}) rotate(${rotation}deg)`,
          transformOrigin: "center center",
        }}
      >
        <svg
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
          viewBox={`0 0 ${VIDEO_WIDTH} ${VIDEO_HEIGHT}`}
          style={{position: "absolute", inset: 0}}
        >
          <polygon
            points={polyPoints}
            fill="none"
            stroke={PALETTE.hotPink}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Tooltips fading out as polygon expands past 3x. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${expandScale}) rotate(${rotation}deg)`,
          transformOrigin: "center center",
          opacity: interpolate(expandScale, [1, 3], [1, 0], clamped),
        }}
      >
        <SmallTooltip
          x={v0.x}
          y={v0.y}
          label="Sarah"
          bg={PALETTE.blueTooltip}
          text={PALETTE.blueTooltipText}
          anchor="ne"
        />
        <SmallTooltip
          x={v1.x}
          y={v1.y}
          label="Will"
          bg={PALETTE.mintTooltip}
          text={PALETTE.mintTooltipText}
          anchor="sw"
        />
      </div>

      {/* "that let you" — fixed center, doesn't scale. */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: txtOpacity,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: FONT.bold,
            fontSize: 76,
            color: PALETTE.white,
            letterSpacing: -1.4,
          }}
        >
          that let you
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const pctPoint = (p: {x: number; y: number}) =>
  `${(p.x / VIDEO_WIDTH) * 100}% ${(p.y / VIDEO_HEIGHT) * 100}%`;

const SmallTooltip: React.FC<{
  x: number;
  y: number;
  label: string;
  bg: string;
  text: string;
  anchor: "ne" | "sw";
}> = ({x, y, label, bg, text, anchor}) => {
  const offsetX = anchor === "ne" ? 6 : -8;
  const offsetY = anchor === "ne" ? 10 : -34;
  return (
    <div
      style={{
        position: "absolute",
        left: x + offsetX,
        top: y + offsetY,
      }}
    >
      <svg width={20} height={22} style={{display: "block"}}>
        <path
          d={anchor === "ne" ? "M0,0 L18,6 L8,18 Z" : "M2,4 L18,16 L0,22 Z"}
          fill={bg}
        />
      </svg>
      <div
        style={{
          marginTop: -2,
          padding: "4px 9px",
          background: bg,
          color: text,
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.semibold,
          fontSize: 16,
          borderRadius: 5,
          display: "inline-block",
        }}
      >
        {label}
      </div>
    </div>
  );
};

// =============================================================================
//  RewriteScene — REWRITE / THE RULES with PHOTOGRAPHIC pink clouds plate
//  and a 9:16 chroma-keyed falling figure overlaid in the dead-center.
// =============================================================================
const RewriteScene: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const local = frame - 38; // 0 = scene-2 cue
  // Soft entry: clouds fade in under the polygon mask, type lands a little
  // after.
  const enter = interpolate(local, [0, 14], [0, 1], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // Exit: aggressive smash zoom into center with blur. Source f014 reads as a
  // 0.2s punch-in, so we burn ~12 frames of scale and blur, then fade out.
  const exitLocal = frame - 95;
  const exitProgress = interpolate(exitLocal, [0, 14], [0, 1], {
    ...clamped,
    easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  const exitScale = 1 + exitProgress * 1.4; // up to 2.4x for hard punch-in
  const exitBlur = exitProgress * 28; // hefty blur in the last few frames
  const exitOpacity = interpolate(exitLocal, [8, 17], [1, 0], clamped);

  // Subtle ken-burns on the cloud plate in the holding window so it doesn't
  // feel like a static still even if Veo isn't ready.
  const plateZoom = interpolate(local, [0, 70], [1.04, 1.12], clamped);
  const plateShiftX = interpolate(local, [0, 70], [0, -10], clamped);
  const plateShiftY = interpolate(local, [0, 70], [0, -6], clamped);

  // Type push: matches source — the words drift slightly outward (top up,
  // bottom down) as the scene progresses, sharpening the frame-effect.
  const typePush = interpolate(local, [0, 50], [0, 1], clamped);

  return (
    <AbsoluteFill
      style={{
        opacity: enter * exitOpacity,
        transform: `scale(${exitScale})`,
        filter: `blur(${exitBlur}px)`,
      }}
    >
      {/* PLATE — photo clouds. Veo Fast clip if available, else Nano Banana
          still with implied motion via CSS pan/zoom. */}
      <AbsoluteFill
        style={{
          transform: `scale(${plateZoom}) translate(${plateShiftX}px, ${plateShiftY}px)`,
          transformOrigin: "center center",
        }}
      >
        {VIDEO_PLATE_OK ? (
          <OffthreadVideo
            src={staticFile("aigen/scene04/clouds_pink.mp4")}
            muted
            playbackRate={0.8}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Img
            src={staticFile("aigen/scene04/clouds_pink.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </AbsoluteFill>

      {/* Subtle warm vignette to merge plate edges with type frame. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(40,8,20,0.45) 100%)",
        }}
      />

      {/* Falling figure — small, slightly off-center, slow descent + spin. */}
      <FallingFigure frame={frame} />

      {/* REWRITE top, THE RULES bottom — uppercase rigid frame. */}
      <div
        style={{
          position: "absolute",
          top: 36 - typePush * 16,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 188,
          color: PALETTE.white,
          letterSpacing: -5,
          lineHeight: 0.92,
          textShadow: "0 6px 28px rgba(0,0,0,0.42)",
        }}
      >
        REWRITE
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 36 - typePush * 16,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 188,
          color: PALETTE.white,
          letterSpacing: -5,
          lineHeight: 0.92,
          textShadow: "0 6px 28px rgba(0,0,0,0.42)",
        }}
      >
        THE RULES
      </div>
    </AbsoluteFill>
  );
};

const FallingFigure: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 38;
  // The figure starts up-left, drifts slightly right and down, with mild
  // spin — reads as slow-mo free-fall.
  const t = interpolate(local, [0, 70], [0, 1], clamped);
  const figureX = interpolate(t, [0, 1], [-30, 80]);
  const figureY = interpolate(t, [0, 1], [-40, 60]);
  const rot = interpolate(t, [0, 1], [-3, 12]);
  const breathe = Math.sin((local - 12) * 0.07) * 6;

  // Figure scale matches source — figure fills ~80% of vertical between text.
  const figureH = 880;
  const figureW = figureH * (768 / 1376); // aspect of the alpha asset

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: figureW,
        height: figureH,
        transform: `translate(calc(-50% + ${figureX}px), calc(-50% + ${figureY + breathe}px)) rotate(${rot}deg)`,
        filter: "drop-shadow(0 28px 48px rgba(60, 10, 30, 0.55))",
      }}
    >
      <Img
        src={staticFile("aigen/scene04/falling_figure_alpha.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    </div>
  );
};

// =============================================================================
//  DreamScene — DREAM / BIGGER on mountain peak (photo plate + walking figure).
//  Phase 4 enters with a slight scale-down (1.08 → 1.0) and quick fade — the
//  punch from the smash cut lands here.
// =============================================================================
const DreamScene: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const local = frame - 100;
  // Smash cut from RewriteScene at scene-local ~108. Hold blur+scale until
  // then, then do a quick scale-out / unblur as the photo plate settles.
  const enterScale = interpolate(local, [0, 14], [1.18, 1.0], {
    ...clamped,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const plateOpacity = interpolate(local, [0, 6], [0, 1], clamped);
  const enterBlur = interpolate(local, [0, 14], [16, 0], clamped);

  // DREAM/BIGGER text waits until the smash settles — local ~12-22.
  const textOpacity = interpolate(local, [12, 22], [0, 1], clamped);

  // Slow Ken Burns on the mountain plate — pulls back gently after entry.
  const plateZoom = interpolate(local, [0, 50], [1.10, 1.0], clamped);
  const plateShiftY = interpolate(local, [0, 50], [12, 0], clamped);

  // Type push: very subtle drift outward to amplify scale.
  const typePush = interpolate(local, [12, 50], [0, 1], clamped);

  return (
    <AbsoluteFill
      style={{
        opacity: plateOpacity,
        transform: `scale(${enterScale})`,
        filter: `blur(${enterBlur}px)`,
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${plateZoom}) translateY(${plateShiftY}px)`,
        }}
      >
        {VIDEO_PLATE_OK ? (
          <OffthreadVideo
            src={staticFile("aigen/scene04/mountain_peak.mp4")}
            muted
            playbackRate={0.75}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Img
            src={staticFile("aigen/scene04/mountain_peak.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </AbsoluteFill>

      {/* Walking figure on the summit — small, just left-of-center on the
          mountain ridge. */}
      <WalkingFigure frame={frame} />

      <div
        style={{
          position: "absolute",
          top: 130 - typePush * 14,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 188,
          color: PALETTE.white,
          letterSpacing: -5,
          textShadow: "0 4px 24px rgba(0,0,0,0.5)",
          opacity: textOpacity,
        }}
      >
        DREAM
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 100 - typePush * 14,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: FONT.hero,
          fontSize: 188,
          color: PALETTE.white,
          letterSpacing: -5,
          textShadow: "0 4px 24px rgba(0,0,0,0.5)",
          opacity: textOpacity,
        }}
      >
        BIGGER
      </div>
    </AbsoluteFill>
  );
};

const WalkingFigure: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 100;
  // Source: figure walks left-to-right across the summit ridge in slow-mo.
  // Stride is gentle; figure stays roughly center-frame but drifts slightly.
  // Source: figure walks across the summit in slow-mo. Stride is gentle.
  const t = interpolate(local, [12, 60], [0, 1], clamped);
  // Drift toward the right edge of the grass crown (matches source motion).
  const driftX = interpolate(t, [0, 1], [-30, 90]);
  // Figure size on summit. Source has figure ~20-25% of viewport height.
  const figH = 260;
  const figW = figH * (768 / 1376);
  // Reveal figure shortly after the smash lands so it doesn't appear during
  // the blur cut.
  const opacity = interpolate(local, [10, 20], [0, 1], clamped);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: figW,
        height: figH,
        // Sit the figure on the grass crown of the summit ridge. The peak's
        // grass plateau in the plate is small — center the figure over the
        // grass with feet just touching the ridge.
        transform: `translate(calc(-50% + ${driftX - 80}px), calc(-50% - 80px))`,
        filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.45))",
        opacity,
      }}
    >
      <Img
        src={staticFile("aigen/scene04/walking_figure_alpha.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    </div>
  );
};
