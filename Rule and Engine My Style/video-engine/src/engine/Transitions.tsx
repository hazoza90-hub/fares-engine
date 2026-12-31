import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  band,
  FADE_TO_BLACK_SEC,
  FLASH_SEC,
  heavyEaseOut,
  IRIS_SEC,
  lerp,
  LIGHT_FLASH_BG,
  midSmooth,
  prog,
  RACK_FOCUS_BLUR_PX,
  sanitizeSvgId,
  STUDIO_WHITE,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipExp,
} from "./tokens";

function tileHash(c: number, r: number, seed = 17): number {
  let h = (c * 374761393 + r * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

// ============================================================================
// DIRECTIONAL BLUR FILTER (SVG feGaussianBlur decoupled stdDeviation="x y")
// Uses sanitized React.useId() internally & isolates blur on an inner wrapper
// so style.filter on the outer container (e.g. drop-shadow) is NEVER clobbered.
// ============================================================================
export const DirectionalBlurFilter: React.FC<{
  filterId?: string;
  blurX: number;
  blurY: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ filterId, blurX, blurY, style, children }) => {
  const safeUid = sanitizeSvgId(React.useId());
  const resolvedId = `${filterId ? `${sanitizeSvgId(filterId)}_` : "dbf_"}${safeUid}`;
  const sx = Math.max(0, Number.isFinite(blurX) ? blurX : 0);
  const sy = Math.max(0, Number.isFinite(blurY) ? blurY : 0);
  const active = sx >= 0.35 || sy >= 0.35;

  return (
    <>
      {active && (
        <svg
          width={0}
          height={0}
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
        >
          <defs>
            <filter
              id={resolvedId}
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div style={style}>
        {active ? (
          <div
            style={{
              width: "100%",
              height: "100%",
              filter: `url(#${resolvedId})`,
            }}
          >
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </>
  );
};

// ============================================================================
// AXIS WHIP SWAP (Directional whip slide with velocity-coupled X or Y blur)
// ============================================================================
export type WhipDirection = "left" | "right" | "up" | "down";

export const AxisWhipSwap: React.FC<{
  id?: string;
  startFrame: number;
  endFrame: number;
  direction?: WhipDirection;
  mode?: "in" | "out";
  distance?: number;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
  easing?: (t: number) => number;
  blurMultiplier?: number;
  maxBlur?: number;
  /** Optional solid flash card wipe color (e.g. "#FCFCFC" for T4 white card flash). */
  flashCardColor?: string;
  /** Optional flash card duration in frames (defaults to 1f @ 30fps). */
  flashCardFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  id,
  startFrame,
  endFrame,
  direction,
  mode = "out",
  distance,
  fromX,
  fromY,
  toX,
  toY,
  easing = whipExp,
  blurMultiplier = 0.24,
  maxBlur = 42,
  flashCardColor,
  flashCardFrames,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = sanitizeSvgId(React.useId());
  const filterId = `aw_${id ? `${sanitizeSvgId(id)}_` : ""}${uid}`;

  const isHorizontal = direction === "left" || direction === "right";
  const autoDist = distance ?? (isHorizontal ? VIDEO_WIDTH + 120 : Math.round(VIDEO_HEIGHT * 0.72));

  let fx = fromX ?? 0;
  let fy = fromY ?? 0;
  let tx = toX ?? 0;
  let ty = toY ?? 0;

  if (direction && fromX === undefined && fromY === undefined && toX === undefined && toY === undefined) {
    if (direction === "left") {
      fx = mode === "in" ? autoDist : 0;
      tx = mode === "in" ? 0 : -autoDist;
    } else if (direction === "right") {
      fx = mode === "in" ? -autoDist : 0;
      tx = mode === "in" ? 0 : autoDist;
    } else if (direction === "up") {
      fy = mode === "in" ? autoDist : 0;
      ty = mode === "in" ? 0 : -autoDist;
    } else if (direction === "down") {
      fy = mode === "in" ? -autoDist : 0;
      ty = mode === "in" ? 0 : autoDist;
    }
  }

  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
  const pPrev = interpolate(frame - 1, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

  const fpsNorm = fps / 60;
  const x = lerp(fx, tx, p);
  const y = lerp(fy, ty, p);
  const vx = Math.abs(lerp(fx, tx, p) - lerp(fx, tx, pPrev)) * fpsNorm;
  const vy = Math.abs(lerp(fy, ty, p) - lerp(fy, ty, pPrev)) * fpsNorm;
  const blurX = Math.min(maxBlur, vx * blurMultiplier);
  const blurY = Math.min(maxBlur, vy * blurMultiplier);

  const resolvedFlashFrames = flashCardFrames ?? Math.max(1, Math.round(fps / 30));
  const showFlashCard =
    flashCardColor !== undefined &&
    frame >= startFrame &&
    frame < startFrame + resolvedFlashFrames;

  const content = (
    <DirectionalBlurFilter
      filterId={filterId}
      blurX={blurX}
      blurY={blurY}
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
        ...style,
      }}
    >
      {children}
    </DirectionalBlurFilter>
  );

  if (!flashCardColor) return content;

  const flashP = (frame - startFrame) / Math.max(1, resolvedFlashFrames);
  const flashOp = flashP === 0 ? 1 : lerp(0.92, 0.0, flashP);

  return (
    <>
      {content}
      {showFlashCard && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: flashCardColor,
            opacity: flashOp,
            pointerEvents: "none",
            zIndex: 50,
          }}
        />
      )}
    </>
  );
};

// ============================================================================
// RADIAL ZOOM-THROUGH CUT (Fast zoom-blur streak explosion into next shot)
// ============================================================================
export const RadialZoomThroughCut: React.FC<{
  mode: "out" | "in";
  startFrame: number;
  endFrame: number;
  maxScale?: number;
  maxBlurPx?: number;
  echoCount?: number;
  originX?: string;
  originY?: string;
  children: React.ReactNode;
}> = ({
  mode,
  startFrame,
  endFrame,
  maxScale = 2.65,
  maxBlurPx = 18,
  echoCount = 4,
  originX = "50%",
  originY = "50%",
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: mode === "out" ? Easing.in(Easing.cubic) : heavyEaseOut,
  });

  const active = frame >= startFrame && frame <= endFrame;
  if (!active) return <>{children}</>;

  const scale = mode === "out" ? lerp(1.0, maxScale, p) : lerp(1.18, 1.0, p);
  const blurPx = mode === "out" ? lerp(0, maxBlurPx, p) : lerp(maxBlurPx * 0.68, 0, p);
  const strength = mode === "out" ? p : 1 - p;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {strength > 0.08 &&
        Array.from({ length: echoCount }).map((_, i) => {
          const frac = (i + 1) / echoCount;
          const echoScale =
            mode === "out"
              ? scale * (1 + frac * 0.28 * strength)
              : scale * (1 + frac * 0.22 * strength);
          const echoOp = strength * (0.28 * (1 - frac * 0.55));
          return (
            <AbsoluteFill
              key={i}
              style={{
                transformOrigin: `${originX} ${originY}`,
                transform: `scale(${echoScale.toFixed(4)})`,
                opacity: echoOp,
                filter: `blur(${(blurPx * (0.7 + frac * 0.6)).toFixed(1)}px)`,
              }}
            >
              {children}
            </AbsoluteFill>
          );
        })}

      <AbsoluteFill
        style={{
          transformOrigin: `${originX} ${originY}`,
          transform: `scale(${scale.toFixed(4)})`,
          filter: blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================================
// SILHOUETTE MATCH CUT (FPS-aware 4f matte -> 2f flash -> 3f target matte -> flip)
// ============================================================================
export const SilhouetteMatchCut: React.FC<{
  strobeStartFrame: number;
  sourceNode: React.ReactNode;
  targetNode: React.ReactNode;
  sourceBg?: string;
  targetBg?: string;
  postFlipOverlay?: React.ReactNode;
}> = ({
  strobeStartFrame,
  sourceNode,
  targetNode,
  sourceBg = "#02589C",
  targetBg = "#FDFDFD",
  postFlipOverlay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fScale = fps / 60;
  const matteAEnd = Math.max(1, Math.round(4 * fScale));
  const flashAEnd = matteAEnd + Math.max(1, Math.round(2 * fScale));
  const matteBEnd = flashAEnd + Math.max(1, Math.round(3 * fScale));
  const rel = frame - strobeStartFrame;

  if (rel < 0) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        {sourceNode}
      </div>
    );
  }
  if (rel < matteAEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: "brightness(0) invert(1)",
          }}
        >
          {sourceNode}
        </div>
      </div>
    );
  }
  if (rel < flashAEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        {sourceNode}
      </div>
    );
  }
  if (rel < matteBEnd) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: sourceBg }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: "brightness(0) invert(1)",
          }}
        >
          {targetNode}
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: targetBg }}>
      {targetNode}
      {postFlipOverlay}
    </div>
  );
};

// ============================================================================
// PIXEL MOSAIC WIPE (L->R / R->L discrete square tiles, unique useId mask)
// ============================================================================
export const PixelMosaicWipe: React.FC<{
  startFrame: number;
  endFrame: number;
  tileSize?: number;
  direction?: "ltr" | "rtl";
  accentColor?: string;
  children: React.ReactNode;
}> = ({
  startFrame,
  endFrame,
  tileSize = 28,
  direction = "ltr",
  accentColor = "#2C1B12",
  children,
}) => {
  const frame = useCurrentFrame();
  const maskId = `pmw_mask_${sanitizeSvgId(React.useId())}`;
  if (frame < startFrame) return null;
  if (frame >= endFrame) return <AbsoluteFill>{children}</AbsoluteFill>;

  const t = (frame - startFrame) / Math.max(1, endFrame - startFrame);
  const progress = interpolate(
    t,
    [0, 0.25, 0.45, 0.56, 0.67, 0.85, 1.0],
    [0.0, 0.14, 0.51, 0.86, 0.95, 0.995, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cols = Math.ceil(VIDEO_WIDTH / tileSize);
  const rows = Math.ceil(VIDEO_HEIGHT / tileSize);
  const rects: React.ReactNode[] = [];
  const sparkles: React.ReactNode[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = direction === "rtl" ? 1 - (c + 0.5) / cols : (c + 0.5) / cols;
      const jitter = (tileHash(c, r, 41) - 0.5) * 0.58;
      const threshold = u + jitter;
      if (progress >= threshold) {
        rects.push(
          <rect
            key={`${c}_${r}`}
            x={c * tileSize}
            y={r * tileSize}
            width={tileSize + 0.5}
            height={tileSize + 0.5}
            fill="white"
          />
        );
      } else if (progress >= threshold - 0.16 && tileHash(c, r, 99) > 0.62) {
        sparkles.push(
          <rect
            key={`s_${c}_${r}`}
            x={c * tileSize}
            y={r * tileSize}
            width={tileSize * 0.92}
            height={tileSize * 0.92}
            fill={tileHash(c, r, 13) > 0.45 ? "#B80102" : accentColor}
            opacity={0.95}
          />
        );
      }
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <mask id={maskId}>
            <rect width={VIDEO_WIDTH} height={VIDEO_HEIGHT} fill="black" />
            {rects}
          </mask>
        </defs>
      </svg>
      <AbsoluteFill style={{ mask: `url(#${maskId})`, WebkitMask: `url(#${maskId})` }}>
        {children}
      </AbsoluteFill>
      <svg
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {sparkles}
      </svg>
    </AbsoluteFill>
  );
};

// ============================================================================
// PIXEL SLIT PORTAL REVEAL (Center-out glowing vertical pixel-slit reveal)
// ============================================================================
export const PixelSlitPortalReveal: React.FC<{
  startFrame: number;
  endFrame: number;
  finalWidthPx: number;
  finalHeightPx: number;
  centerX?: number;
  centerY?: number;
  glowColor?: string;
  children: React.ReactNode;
}> = ({
  startFrame,
  endFrame,
  finalWidthPx,
  finalHeightPx,
  centerX = VIDEO_WIDTH / 2,
  centerY = VIDEO_HEIGHT / 2,
  glowColor = "rgba(255, 220, 210, 0.9)",
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const p = interpolate(
    (frame - startFrame) / Math.max(1, endFrame - startFrame),
    [0, 0.14, 0.30, 0.45, 0.65, 0.85, 1.0],
    [0.02, 0.18, 0.46, 0.68, 0.84, 0.95, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const curW = Math.max(6, finalWidthPx * p);
  const left = centerX - curW / 2;
  const top = centerY - finalHeightPx / 2;
  const activeReveal = frame < endFrame + 2;

  const tile = 24;
  const fringeBlocks: React.ReactNode[] = [];
  if (activeReveal) {
    const rows = Math.ceil(finalHeightPx / tile);
    for (let r = 0; r < rows; r++) {
      const hL = tileHash(r, frame, 5);
      const hR = tileHash(r, frame, 19);
      if (hL > 0.18) {
        const off = (hL - 0.18) * 145 * (1 - p * 0.42);
        fringeBlocks.push(
          <div
            key={`l_${r}`}
            style={{
              position: "absolute",
              left: left - off - tile * 0.6,
              top: top + r * tile,
              width: tile * (0.55 + hL * 0.6),
              height: tile * 0.9,
              backgroundColor: hL > 0.72 ? "#FFEAEA" : hL > 0.48 ? "#7D8B99" : "#3E4A56",
              opacity: (1 - p * 0.35) * 0.92,
              boxShadow: hL > 0.76 ? `0 0 18px ${glowColor}` : undefined,
            }}
          />
        );
      }
      if (hR > 0.55) {
        const off = (hR - 0.55) * 55 * (1 - p * 0.55);
        fringeBlocks.push(
          <div
            key={`r_${r}`}
            style={{
              position: "absolute",
              left: left + curW + off - tile * 0.4,
              top: top + r * tile,
              width: tile * (0.5 + hR * 0.45),
              height: tile * 0.8,
              backgroundColor: hR > 0.82 ? "#FFE6E6" : "#8FA8B8",
              opacity: (1 - p * 0.45) * 0.78,
              boxShadow: hR > 0.84 ? `0 0 14px ${glowColor}` : undefined,
            }}
          />
        );
      }
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {activeReveal && (
        <div
          style={{
            position: "absolute",
            left: left - 22,
            top: top - 16,
            width: curW + 44,
            height: finalHeightPx + 32,
            borderRadius: 34,
            boxShadow: `0 0 ${Math.round(52 * (1 - p * 0.45))}px ${glowColor}, 0 0 28px rgba(255,60,60,0.55)`,
            opacity: 1 - p * 0.65,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left,
          top,
          width: curW,
          height: finalHeightPx,
          overflow: "hidden",
          borderRadius: p > 0.85 ? 28 : 8,
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -(finalWidthPx - curW) / 2,
            top: 0,
            width: finalWidthPx,
            height: finalHeightPx,
          }}
        >
          {children}
        </div>
      </div>

      {fringeBlocks}
    </AbsoluteFill>
  );
};

// ============================================================================
// RACK FOCUS BACKDROP (Animated DoF bokeh blur + FPS-normalized dark blink)
// ============================================================================
export const RackFocusBackdrop: React.FC<{
  blurStartFrame: number;
  blurEndFrame: number;
  maxBlurPx?: number;
  blinkFrame?: number;
  blinkOpacity?: number;
  children: React.ReactNode;
}> = ({
  blurStartFrame,
  blurEndFrame,
  maxBlurPx = RACK_FOCUS_BLUR_PX,
  blinkFrame,
  blinkOpacity = 0.56,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blinkDurationFrames = Math.max(1, Math.round(fps / 30));
  const blur = interpolate(frame, [blurStartFrame, blurEndFrame], [0, maxBlurPx], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1.0),
  });
  const isBlink =
    blinkFrame !== undefined &&
    frame >= blinkFrame &&
    frame < blinkFrame + blinkDurationFrames;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : undefined,
          transform: blur > 0.5 ? `scale(${(1 + blur * 0.0025).toFixed(4)})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {isBlink && (
        <AbsoluteFill
          style={{
            backgroundColor: "#141C28",
            opacity: blinkOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// WHITE CARD FLASH WIPE (T4 signature solid #FCFCFC card wipe)
// ============================================================================
export const WhiteCardFlashWipe: React.FC<{
  flashFrame: number;
  durationFrames?: number;
  color?: string;
  leftPct?: number;
  topPct?: number;
  widthPct?: number;
  heightPct?: number;
}> = ({
  flashFrame,
  durationFrames,
  color = STUDIO_WHITE,
  leftPct = 21.5,
  topPct = 25.5,
  widthPct = 56,
  heightPct = 49,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolvedDuration = durationFrames ?? Math.max(1, Math.round(2 * (fps / 30)));
  if (frame < flashFrame || frame >= flashFrame + resolvedDuration) return null;
  const p = (frame - flashFrame) / Math.max(1, resolvedDuration);
  const opacity = p === 0 ? 1 : lerp(0.92, 0.0, p);
  const scaleX = p === 0 ? 1.0 : 0.96;
  const xOffset = p === 0 ? 0 : 12;

  return (
    <div
      style={{
        position: "absolute",
        left: `${leftPct}%`,
        top: `${topPct}%`,
        width: `${widthPct}%`,
        height: `${heightPct}%`,
        backgroundColor: color,
        opacity,
        transform: `translate3d(${xOffset}px, 0, 0) scaleX(${scaleX})`,
        boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
};

// ============================================================================
// VERTICAL COLLAPSE WIPE (preset="topDown" | "midline")
// ============================================================================
export const VerticalCollapseWipe: React.FC<{
  startFrame: number;
  endFrame?: number;
  fullWidth: number;
  fullHeight: number;
  centerX: number;
  centerY: number;
  preset?: "topDown" | "midline";
  borderRadius?: number;
  topRatio?: number;
  botRatio?: number;
  easing?: (t: number) => number;
  backgroundColor?: string;
  boxShadow?: string;
  children: React.ReactNode;
}> = ({
  startFrame,
  endFrame,
  fullWidth,
  fullHeight,
  centerX,
  centerY,
  preset = "topDown",
  borderRadius,
  topRatio,
  botRatio,
  easing = Easing.bezier(0.35, 0.0, 0.72, 0.65),
  backgroundColor,
  boxShadow,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolvedEnd = endFrame ?? startFrame + Math.max(1, Math.round(12 * (fps / 60)));

  if (frame >= resolvedEnd) return null;

  const isMidline = preset === "midline";
  const resolvedBorderRadius = borderRadius ?? (isMidline ? 0 : 26);
  const resolvedTopRatio = topRatio ?? (isMidline ? 0.5 : 0.72);
  const resolvedBotRatio = botRatio ?? (isMidline ? 0.5 : 0.28);
  const resolvedBg = backgroundColor ?? (isMidline ? "transparent" : "#F9EFE2");

  const p = interpolate(frame, [startFrame, resolvedEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

  const topInset = fullHeight * resolvedTopRatio * p;
  const botInset = fullHeight * resolvedBotRatio * p;
  const currentH = Math.max(0, fullHeight - topInset - botInset);
  const currentTop = centerY - fullHeight / 2 + topInset;

  if (currentH <= 2) return null;

  const resolvedShadow =
    boxShadow !== undefined
      ? boxShadow
      : isMidline
        ? "none"
        : p > 0.02
          ? "0 6px 14px rgba(0,0,0,0.16), 0 0 0 1px rgba(180,165,148,0.45) inset"
          : "0 10px 22px rgba(0,0,0,0.15)";

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - fullWidth / 2,
        top: currentTop,
        width: fullWidth,
        height: currentH,
        overflow: "hidden",
        borderRadius:
          p > 0.02
            ? `0 0 ${resolvedBorderRadius}px ${resolvedBorderRadius}px`
            : `${resolvedBorderRadius}px`,
        boxShadow: resolvedShadow,
        backgroundColor: p > 0.02 ? resolvedBg : "transparent",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -topInset,
          width: fullWidth,
          height: fullHeight,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// CIRCULAR IRIS WIPE (0.58s locked — ONLY for Quran/Hadith & Cream<->Espresso)
// ============================================================================
export const CircularIrisWipe: React.FC<{
  startSec: number;
  durationSec?: number;
  originX?: string;
  originY?: string;
  mode?: "open" | "close";
  background?: string;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  startSec,
  durationSec = IRIS_SEC,
  originX = "50%",
  originY = "50%",
  mode = "open",
  background,
  zIndex = 20,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (mode === "open" && t < startSec) return null;

  const p = prog(t, startSec, startSec + durationSec, midSmooth);
  const radius = mode === "open" ? p * 155 : (1 - p) * 155;
  const done = t >= startSec + durationSec + 0.02;

  if (mode === "close" && done) return null;

  return (
    <AbsoluteFill
      style={{
        background,
        clipPath:
          mode === "open" && done
            ? undefined
            : `circle(${radius.toFixed(1)}% at ${originX} ${originY})`,
        zIndex,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ============================================================================
// LIGHT FLASH REVEAL (0.38s locked warm gold/white transition flash)
// ============================================================================
export const LightFlashReveal: React.FC<{
  startSec: number;
  durationSec?: number;
  peakOpacity?: number;
  zIndex?: number;
}> = ({
  startSec,
  durationSec = FLASH_SEC,
  peakOpacity = 0.85,
  zIndex = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const inEnd = startSec + durationSec * 0.42;
  const outStart = startSec + durationSec * 0.5;
  const outEnd = startSec + durationSec;
  const op = band(t, startSec, inEnd, outStart, outEnd) * peakOpacity;

  if (op <= 0.005) return null;

  return (
    <AbsoluteFill
      style={{
        background: LIGHT_FLASH_BG,
        opacity: op,
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
};

// ============================================================================
// FADE TO BLACK (Linear fade-to-black outro overlay, default FADE_TO_BLACK_SEC)
// ============================================================================
export const FadeToBlack: React.FC<{
  startFrame: number;
  endFrame?: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const resolvedEnd = endFrame ?? startFrame + Math.max(1, Math.round(FADE_TO_BLACK_SEC * fps));
  const opacity = interpolate(frame, [startFrame, resolvedEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        opacity,
        pointerEvents: "none",
        zIndex: 999,
      }}
    />
  );
};
