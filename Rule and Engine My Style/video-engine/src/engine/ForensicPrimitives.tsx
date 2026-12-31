import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveCharacterShadow } from "./CameraAndTransitions";
import {
  BLUE_SPOTLIGHT_TL,
  BOTTOM_FEATHER_DEFAULT_PCT,
  CHARCOAL_STUDIO_BG,
  CharacterShadowMode,
  COLORS,
  CREAM_BG,
  CRIMSON_SPOTLIGHT_BR,
  CRIMSON_STUDIO_BG,
  ESPRESSO_BG,
  FADE_TO_BLACK_SEC,
  FONT_AR,
  FONT_EN,
  FONT_QURAN,
  heavyEaseOut,
  lerp,
  RACK_FOCUS_BLUR_PX,
  SELF_GLOW_BLUR_PX,
  STUDIO_WHITE,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./tokens";

// ============================================================================
// FORENSIC PRIMITIVES (Promoted permanently from fares_ref_1_niqab V3)
// 100% backward compatible — Warm Espresso/Cream defaults remain untouched.
// ============================================================================

// ============================================================================
// CORNER SPOTLIGHT BACKDROP (0% grain, overscan-safe living spot motion)
// Supports blue, crimson, white, charcoal, crimsonStudio, plus Warm Espresso & Cream.
// ============================================================================
export const CornerSpotlightBackdrop: React.FC<{
  mode: "blue" | "crimson" | "white" | "espresso" | "cream" | "charcoal" | "crimsonStudio";
  tintBlueProgress?: number; // 0..1 (#FCFCFC -> #C5E0F8 for white->blue pre-shift)
  /** Darkened charcoal variant for outro frames (used when mode="charcoal"). */
  outro?: boolean;
  /** Backlight glow intensity 0.4..1.0 (used when mode="crimsonStudio"). */
  hotGlow?: number;
  spotScale?: number;
  spotShiftX?: number;
  spotShiftY?: number;
  style?: React.CSSProperties;
}> = ({
  mode,
  tintBlueProgress = 0,
  outro = false,
  hotGlow = 1,
  spotScale = 1,
  spotShiftX = 0,
  spotShiftY = 0,
  style,
}) => {
  let background = STUDIO_WHITE;
  if (mode === "blue") background = BLUE_SPOTLIGHT_TL;
  else if (mode === "crimson") background = CRIMSON_SPOTLIGHT_BR;
  else if (mode === "espresso") background = ESPRESSO_BG;
  else if (mode === "cream") background = CREAM_BG;
  else if (mode === "charcoal") {
    background = outro
      ? "radial-gradient(ellipse 105% 78% at 32% 84%, #262626 0%, #1A1A1A 40%, #121212 76%, #080808 100%)"
      : CHARCOAL_STUDIO_BG;
  } else if (mode === "crimsonStudio") {
    const glowA = Math.min(1, Math.max(0.4, hotGlow));
    background =
      hotGlow === 1
        ? CRIMSON_STUDIO_BG
        : [
            `radial-gradient(ellipse 110% 52% at 38% 92%, rgba(227,1,1,${glowA.toFixed(2)}) 0%, rgba(213,1,2,${(glowA * 0.65).toFixed(2)}) 40%, rgba(140,0,1,0) 78%)`,
            `radial-gradient(ellipse 72% 62% at 96% 8%, #580000 0%, #6A0001 38%, rgba(140,0,1,0) 80%)`,
            `radial-gradient(ellipse 90% 80% at 14% 38%, #C50102 0%, #AA0102 36%, #8C0001 74%, #590000 100%)`,
          ].join(", ");
  } else if (tintBlueProgress > 0.005) {
    const r = Math.round(lerp(252, 197, tintBlueProgress));
    const g = Math.round(lerp(252, 224, tintBlueProgress));
    const b = Math.round(lerp(252, 248, tintBlueProgress));
    background = `rgb(${r}, ${g}, ${b})`;
  }
  const minOverscan = Math.max(
    1,
    1 + (Math.abs(spotShiftX) / (VIDEO_WIDTH / 2)) * 1.05,
    1 + (Math.abs(spotShiftY) / (VIDEO_HEIGHT / 2)) * 1.05
  );
  const safeScale = Math.max(spotScale, minOverscan);
  const hasMotion =
    Math.abs(safeScale - 1) > 0.001 ||
    Math.abs(spotShiftX) > 0.1 ||
    Math.abs(spotShiftY) > 0.1;
  return (
    <AbsoluteFill
      style={{
        background,
        pointerEvents: "none",
        transform: hasMotion
          ? `translate3d(${spotShiftX.toFixed(1)}px, ${spotShiftY.toFixed(1)}px, 0) scale(${safeScale.toFixed(4)})`
          : undefined,
        ...style,
      }}
    />
  );
};

// ============================================================================
// #1: PIXEL MOSAIC WIPE (L->R / R->L discrete square tiles) + ELEMENT SHATTER
// ============================================================================
function tileHash(c: number, r: number, seed = 17): number {
  let h = (c * 374761393 + r * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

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
  if (frame < startFrame) return null;
  if (frame >= endFrame) return <AbsoluteFill>{children}</AbsoluteFill>;

  // Exact S-curve progress matching f0285(14%) -> f0287(51%) -> f0288(86%) -> f0289(95%)
  const t = (frame - startFrame) / Math.max(1, endFrame - startFrame);
  const progress = interpolate(
    t,
    [0, 0.25, 0.45, 0.56, 0.67, 0.85, 1.0],
    [0.0, 0.14, 0.51, 0.86, 0.95, 0.995, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cols = Math.ceil(VIDEO_WIDTH / tileSize);
  const rows = Math.ceil(VIDEO_HEIGHT / tileSize);
  const maskId = `pmw_mask_${startFrame}`;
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

export const PixelShatterOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
  x: number;
  y: number;
  width: number;
  height: number;
  tileSize?: number;
  colors?: string[];
}> = ({
  startFrame,
  endFrame,
  x,
  y,
  width,
  height,
  tileSize = 20,
  colors = ["#D99B43", "#F5D8A8", "#FAF5EE", "#9A5B22"],
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;
  const p = (frame - startFrame) / Math.max(1, endFrame - startFrame);
  const cols = Math.ceil(width / tileSize);
  const rows = Math.ceil(height / tileSize);
  const squares: React.ReactNode[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = tileHash(c, r, 73);
      if (h > 0.58 - p * 0.4 && h < 0.92) {
        const driftX = (tileHash(c, r, 7) - 0.35) * 48 * p;
        const driftY = (tileHash(c, r, 11) - 0.5) * 32 * p;
        const col = colors[Math.floor(tileHash(c, r, 23) * colors.length)];
        squares.push(
          <rect
            key={`${c}_${r}`}
            x={c * tileSize + driftX}
            y={r * tileSize + driftY}
            width={tileSize * 0.88}
            height={tileSize * 0.88}
            fill={col}
            opacity={Math.max(0, 1 - p * 0.92)}
          />
        );
      }
    }
  }

  return (
    <svg
      width={width + 80}
      height={height + 80}
      style={{
        position: "absolute",
        left: x - 40,
        top: y - 40,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <g transform="translate(40,40)">{squares}</g>
    </svg>
  );
};

// ============================================================================
// #2: PIXEL SLIT PORTAL REVEAL (Center-out glowing vertical pixel-slit reveal)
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
// #3: RACK FOCUS BACKDROP (Animated DoF bokeh blur + optional 1f dark blink)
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
  const blur = interpolate(frame, [blurStartFrame, blurEndFrame], [0, maxBlurPx], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1.0),
  });
  const isBlink = blinkFrame !== undefined && frame === blinkFrame;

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
// #4: GLOW PILL MORPH (Speech pill -> blur-morph -> ticking analog clock -> exit)
// ============================================================================
export const GlowPillMorph: React.FC<{
  appearFrame: number;
  word2Frame: number;
  word3Frame: number;
  morphStartFrame: number;
  morphPeakFrame: number;
  morphEndFrame: number;
  exitStartFrame: number;
  exitEndFrame: number;
  /** Center X/Y keyframes across the shot so pill drifts cleanly into layout */
  centerXKeys: Array<[number, number]>;
  centerYKeys: Array<[number, number]>;
  /** Optional scale keyframes for living zoom motion */
  scaleKeys?: Array<[number, number]>;
  words?: [string, string, string];
  textColor?: string;
}> = ({
  appearFrame,
  word2Frame,
  word3Frame,
  morphStartFrame,
  morphPeakFrame,
  morphEndFrame,
  exitStartFrame,
  exitEndFrame,
  centerXKeys,
  centerYKeys,
  scaleKeys,
  words = ["...", "...", "..."],
  textColor = COLORS.bronzeActive,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < appearFrame || frame > exitEndFrame) return null;

  const evalKeys = (keys: Array<[number, number]>) => {
    if (frame <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [f0, v0] = keys[i];
      const [f1, v1] = keys[i + 1];
      if (frame <= f1) {
        const p = interpolate(frame, [f0, f1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.quad),
        });
        return lerp(v0, v1, p);
      }
    }
    return keys[keys.length - 1][1];
  };

  const cx = evalKeys(centerXKeys);
  let cy = evalKeys(centerYKeys);
  const trackScale = scaleKeys ? evalKeys(scaleKeys) : 1.0;

  let exitOp = 1;
  if (frame >= exitStartFrame) {
    const pExit = interpolate(frame, [exitStartFrame, exitEndFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    });
    cy -= 195 * pExit;
    exitOp = 1 - pExit;
  }

  const appearDur = Math.max(1, Math.round(6 * (fps / 30)));
  const appearP = interpolate(frame, [appearFrame, appearFrame + appearDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  const isClock = frame >= morphPeakFrame;
  const morphBlur =
    frame >= morphStartFrame && frame <= morphEndFrame
      ? frame <= morphPeakFrame
        ? interpolate(frame, [morphStartFrame, morphPeakFrame], [0, 22])
        : interpolate(frame, [morphPeakFrame, morphEndFrame], [22, 0])
      : 0;
  const morphScale =
    frame >= morphStartFrame && frame <= morphEndFrame
      ? frame <= morphPeakFrame
        ? interpolate(frame, [morphStartFrame, morphPeakFrame], [1.0, 0.72])
        : interpolate(frame, [morphPeakFrame, morphEndFrame], [0.72, 1.0])
      : 1.0;

  const pillWord =
    frame >= word3Frame ? words[2] : frame >= word2Frame ? words[1] : words[0];

  const clockFrames = Math.max(0, frame - morphPeakFrame) * (30 / fps);
  const secDeg = 200 + clockFrames * 6.5;
  const minDeg = 35 + clockFrames * 0.4;
  const hrDeg = 28 + clockFrames * 0.05;

  const pillW = pillWord.length >= 6 ? 292 : 240;
  const pillH = 196;
  const clockSize = 216;

  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        transform: `translate(-50%, -50%) scale(${(lerp(0.55, 1.0, appearP) * morphScale * trackScale).toFixed(4)})`,
        opacity: appearP * exitOp,
        filter: morphBlur > 0.3 ? `blur(${morphBlur.toFixed(1)}px)` : undefined,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 560,
          height: 560,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.68) 0%, rgba(200,235,255,0.28) 32%, rgba(3,122,250,0) 68%)",
          pointerEvents: "none",
        }}
      />

      {!isClock ? (
        <div style={{ position: "relative", width: pillW, height: pillH }}>
          <svg
            width={pillW}
            height={pillH + 26}
            viewBox={`0 0 ${pillW} ${pillH + 26}`}
            style={{
              overflow: "visible",
              filter: "drop-shadow(0 0 28px rgba(255,255,255,0.9))",
            }}
          >
            <rect
              x={0}
              y={0}
              width={pillW}
              height={pillH}
              rx={pillH / 2}
              ry={pillH / 2}
              fill="#F6FCFC"
            />
            <circle cx={pillW * 0.66} cy={pillH - 2} r={22} fill="#F6FCFC" />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: pillWord.length >= 6 ? 68 : 78,
              color: textColor,
              direction: "rtl",
              paddingBottom: 6,
            }}
          >
            {pillWord}
          </div>
        </div>
      ) : (
        <svg
          width={clockSize}
          height={clockSize}
          viewBox="0 0 200 200"
          style={{
            overflow: "visible",
            filter: "drop-shadow(0 0 34px rgba(255,255,255,0.95))",
          }}
        >
          <circle cx="100" cy="100" r="96" fill="#F5F5F5" stroke="#E0E6EC" strokeWidth="4" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const major = i % 3 === 0;
            const r1 = major ? 72 : 78;
            const r2 = 86;
            return (
              <line
                key={i}
                x1={100 + Math.sin(ang) * r1}
                y1={100 - Math.cos(ang) * r1}
                x2={100 + Math.sin(ang) * r2}
                y2={100 - Math.cos(ang) * r2}
                stroke={major ? "#222" : "#666"}
                strokeWidth={major ? 4.5 : 2.5}
                strokeLinecap="round"
              />
            );
          })}
          <g transform={`rotate(${hrDeg} 100 100)`}>
            <line x1="100" y1="100" x2="100" y2="56" stroke="#1E1E1E" strokeWidth="6.5" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${minDeg} 100 100)`}>
            <line x1="100" y1="100" x2="100" y2="38" stroke="#1E1E1E" strokeWidth="4.5" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${secDeg} 100 100)`}>
            <line x1="100" y1="112" x2="100" y2="28" stroke="#D81F26" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <circle cx="100" cy="100" r="6" fill="#D81F26" />
        </svg>
      )}
    </div>
  );
};

// ============================================================================
// #5: FRAMED MEDIA CARD EXPAND (Vertical framed card -> full-bleed / letterbox)
// ============================================================================
export const FramedMediaCardExpand: React.FC<{
  expandStartFrame: number;
  expandEndFrame: number;
  cardWidth: number;
  cardHeight: number;
  cardCenterX: number;
  cardCenterY: number;
  bandHeight: number;
  bandCenterY: number;
  borderRadius?: number;
  backdropColor?: string;
  children: React.ReactNode;
}> = ({
  expandStartFrame,
  expandEndFrame,
  cardWidth,
  cardHeight,
  cardCenterX,
  cardCenterY,
  bandHeight,
  bandCenterY,
  borderRadius = 26,
  backdropColor = STUDIO_WHITE,
  children,
}) => {
  const frame = useCurrentFrame();
  const pW = interpolate(frame, [expandStartFrame, expandStartFrame + 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
  });
  const pH = interpolate(frame, [expandStartFrame + 7, expandEndFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
  });

  const whiteOp = interpolate(frame, [expandStartFrame, expandStartFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const w = lerp(cardWidth, VIDEO_WIDTH, pW);
  const h =
    pH <= 0
      ? lerp(cardHeight, VIDEO_HEIGHT * 0.72, pW)
      : lerp(VIDEO_HEIGHT * 0.72, bandHeight, pH);
  const cx = lerp(cardCenterX, VIDEO_WIDTH / 2, pW);
  const cy = lerp(cardCenterY, bandCenterY, pH);
  const r = lerp(borderRadius, 0, pW);

  return (
    <AbsoluteFill>
      {whiteOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: VIDEO_WIDTH / 2 - lerp(cardWidth * 0.9, VIDEO_WIDTH * 1.1, pW) / 2,
            top: 0,
            width: lerp(cardWidth * 0.9, VIDEO_WIDTH * 1.1, pW),
            height: VIDEO_HEIGHT,
            backgroundColor: backdropColor,
            opacity: whiteOp,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          overflow: "hidden",
          borderRadius: r,
          boxShadow: pW < 0.95 ? "0 20px 64px rgba(0,0,0,0.48)" : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// #6: RADIAL ACCUSATION RIG (4 corner pointing hands + rotated labels + top icon)
// ============================================================================
export interface AccusationHandSpec {
  src: string;
  label: string;
  xPct: number;
  yPct: number;
  widthPct: number;
  labelOffsetXPct: number;
  labelOffsetYPct: number;
  labelRotateDeg: number;
  driftDirX: number; // +1 right, -1 left
}

export const RadialAccusationRig: React.FC<{
  hands: AccusationHandSpec[];
  emojiSrc: string;
  emojiXPct: number;
  emojiYPct: number;
  startFrame: number;
  endFrame: number;
  fadeProgress?: number;
}> = ({
  hands,
  emojiSrc,
  emojiXPct,
  emojiYPct,
  startFrame,
  endFrame,
  fadeProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const driftP = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = 1 - fadeProgress;

  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      <Img
        src={emojiSrc}
        style={{
          position: "absolute",
          left: `${emojiXPct}%`,
          top: `${emojiYPct + driftP * 1.2}%`,
          width: 214,
          height: "auto",
          transform: "translate(-50%, -50%)",
        }}
      />

      {hands.map((h, i) => {
        const dx = h.driftDirX * driftP * 38;
        return (
          <React.Fragment key={i}>
            <Img
              src={h.src}
              style={{
                position: "absolute",
                left: `calc(${h.xPct}% + ${dx.toFixed(1)}px)`,
                top: `${h.yPct}%`,
                width: `${h.widthPct}%`,
                height: "auto",
                transform: "translate(-50%, -50%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: `calc(${h.xPct + h.labelOffsetXPct}% + ${dx.toFixed(1)}px)`,
                top: `${h.yPct + h.labelOffsetYPct}%`,
                transform: `translate(-50%, -50%) rotate(${h.labelRotateDeg}deg)`,
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 50,
                color: "#2E2E2E",
                direction: "rtl",
                whiteSpace: "nowrap",
              }}
            >
              {h.label}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ============================================================================
// #7: THOUGHT BUBBLE POP (Sequential dot1 -> dot2 -> scalloped cloud pop-in)
// Proportional dot offsets — place inside character's parent coordinate group!
// ============================================================================
export const ThoughtBubblePop: React.FC<{
  dot1Frame: number;
  dot2Frame: number;
  cloudFrame: number;
  iconSrc: string;
  x: number;
  y: number;
  cloudWidth?: number;
  cloudHeight?: number;
  hideAtFrame?: number;
}> = ({
  dot1Frame,
  dot2Frame,
  cloudFrame,
  iconSrc,
  x,
  y,
  cloudWidth = 365,
  cloudHeight = 325,
  hideAtFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < dot1Frame) return null;
  if (hideAtFrame !== undefined && frame >= hideAtFrame) return null;

  const popScale = (f0: number) =>
    frame < f0
      ? 0
      : spring({
          frame: frame - f0,
          fps,
          config: { damping: 14, stiffness: 260, mass: 0.6 },
        });

  const s1 = popScale(dot1Frame);
  const s2 = popScale(dot2Frame);
  const sC = popScale(cloudFrame);

  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      {sC > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: -cloudWidth / 2,
            top: -cloudHeight / 2,
            width: cloudWidth,
            height: cloudHeight,
            transform: `scale(${sC.toFixed(3)})`,
            transformOrigin: "72% 88%",
          }}
        >
          <svg
            width={cloudWidth}
            height={cloudHeight}
            viewBox="0 0 260 220"
            style={{
              overflow: "visible",
              filter: "drop-shadow(0 12px 24px rgba(18,10,6,0.45))",
            }}
          >
            <path
              d="M 55 170 C 16 170 4 134 22 106 C 12 68 42 36 80 42 C 98 12 146 8 172 34 C 214 26 244 62 232 98 C 254 128 238 172 198 176 C 176 202 128 202 104 182 C 86 196 62 188 55 170 Z"
              fill="#FFFFFF"
              stroke="#0E1A2A"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </svg>
          <Img
            src={iconSrc}
            style={{
              position: "absolute",
              left: "50%",
              top: "49%",
              height: cloudHeight * 0.62,
              width: "auto",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      )}

      {s2 > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: cloudWidth * 0.3,
            top: cloudHeight * 0.44,
            width: Math.round(cloudWidth * 0.125),
            height: Math.round(cloudWidth * 0.125),
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            border: "4px solid #0E1A2A",
            transform: `translate(-50%, -50%) scale(${s2.toFixed(3)})`,
          }}
        />
      )}

      {s1 > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: cloudWidth * 0.47,
            top: cloudHeight * 0.61,
            width: Math.round(cloudWidth * 0.082),
            height: Math.round(cloudWidth * 0.082),
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            border: "3.5px solid #0E1A2A",
            transform: `translate(-50%, -50%) scale(${s1.toFixed(3)})`,
          }}
        />
      )}
    </div>
  );
};

// ============================================================================
// #8: COMMENT BUBBLE CARD + EXCLAMATION BLOOM (Social reply cards + glowing !)
// ============================================================================
export const CommentBubbleCard: React.FC<{
  avatarSrc: string;
  username: string;
  textAr: string;
  verified?: boolean;
  x: number;
  y: number;
  width?: number;
  scale?: number;
  opacity?: number;
}> = ({
  avatarSrc,
  username,
  textAr,
  verified = false,
  x,
  y,
  width = 710,
  scale = 1,
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) scale(${scale.toFixed(4)})`,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: "#FCFCF9",
          borderRadius: "24px 24px 24px 4px",
          padding: "26px 34px 28px 30px",
          boxShadow: "0 18px 42px rgba(0, 20, 60, 0.34)",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 24,
        }}
      >
        <svg
          width={34}
          height={34}
          viewBox="0 0 34 34"
          style={{ position: "absolute", left: 0, bottom: -26 }}
        >
          <path d="M 0 0 L 34 0 L 8 28 Q 0 34 0 22 Z" fill="#FCFCF9" />
        </svg>

        <Img
          src={avatarSrc}
          style={{
            width: 86,
            height: 86,
            borderRadius: "50%",
            flexShrink: 0,
            objectFit: "cover",
            border: "2px solid rgba(0,0,0,0.08)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 6,
            flex: 1,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 28,
              color: "#6C727A",
              whiteSpace: "nowrap",
            }}
          >
            <span>Reply to {username}&apos;s</span>
            {verified && (
              <svg width={26} height={26} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="#20D5EC" />
                <path
                  d="M7.5 12.2 L10.6 15.2 L16.8 8.8"
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>comment</span>
          </div>
          <div
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 48,
              color: "#15171A",
              direction: "rtl",
              lineHeight: 1.2,
              whiteSpace: "nowrap",
            }}
          >
            {textAr}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ExclamationBloom: React.FC<{
  count: number;
  x: number;
  y: number;
  size?: number;
  appearFrame?: number;
}> = ({ count, x, y, size = 112, appearFrame = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < appearFrame) return null;

  const positions =
    count === 1
      ? [{ dx: 0, dy: 0, s: 1.0 }]
      : count === 2
        ? [
            { dx: -46, dy: 10, s: 0.88 },
            { dx: 46, dy: -10, s: 1.0 },
          ]
        : [
            { dx: -76, dy: 16, s: 0.82 },
            { dx: 0, dy: -14, s: 1.06 },
            { dx: 76, dy: 16, s: 0.82 },
          ];

  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      {positions.map((pos, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pos.dx,
            top: pos.dy,
            transform: `translate(-50%, -50%) scale(${pos.s})`,
            fontFamily: FONT_EN,
            fontWeight: 800,
            fontSize: size,
            color: "#FFFFFF",
            textShadow:
              "0 0 26px rgba(255,255,255,0.98), 0 0 58px rgba(180,225,255,0.95), 0 0 92px rgba(255,255,255,0.6)",
            lineHeight: 1,
          }}
        >
          !
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// #9: CHARACTER POSE SWAP (Emotion-driven multi-pose + flipX gaze-turn swap)
// ============================================================================
export const CharacterPoseSwap: React.FC<{
  poseASrc: string;
  poseBSrc: string;
  pose: "A" | "B";
  /** Horizontal center X (px @1080p) */
  cx: number;
  /** Vertical center Y (px @1080p) */
  cy: number;
  /** Character height (px @1080p) */
  heightPx: number;
  /** Horizontal mirror (true = facing RIGHT, false = default facing LEFT) */
  flipX?: boolean;
  /** Subtle head/body tilt in degrees */
  rotateDeg?: number;
  shadowMode?: CharacterShadowMode;
  /** Optional soft bottom alpha linear-gradient fade percentage (0..100). */
  bottomFeatherPct?: number;
  /** Optional color-matched outer halo blur radius (px @1080w) behind crisp figure. */
  selfGlowBlurPx?: number;
  style?: React.CSSProperties;
}> = ({
  poseASrc,
  poseBSrc,
  pose,
  cx,
  cy,
  heightPx,
  flipX = false,
  rotateDeg = 0,
  shadowMode = "directional",
  bottomFeatherPct,
  selfGlowBlurPx = 0,
  style,
}) => {
  const src = pose === "A" ? poseASrc : poseBSrc;
  const rot = rotateDeg !== 0 ? ` rotate(${rotateDeg.toFixed(2)}deg)` : "";
  const flip = flipX ? " scaleX(-1)" : "";
  const resolvedMask =
    bottomFeatherPct !== undefined && bottomFeatherPct > 0
      ? `linear-gradient(to bottom, #000000 0%, #000000 ${Math.max(0, 100 - bottomFeatherPct)}%, transparent 100%)`
      : undefined;
  const maskStyle: React.CSSProperties = resolvedMask
    ? { WebkitMaskImage: resolvedMask, maskImage: resolvedMask }
    : {};

  if (selfGlowBlurPx > 0) {
    return (
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%)${rot}${flip}`,
          pointerEvents: "none",
          ...style,
        }}
      >
        <Img
          aria-hidden
          src={src}
          style={{
            position: "absolute",
            inset: 0,
            height: heightPx,
            width: "auto",
            filter: `blur(${selfGlowBlurPx}px) saturate(1.25)`,
            opacity: 0.85,
            transform: "scale(1.06)",
            pointerEvents: "none",
            ...maskStyle,
          }}
        />
        <Img
          src={src}
          style={{
            position: "relative",
            height: heightPx,
            width: "auto",
            filter: resolveCharacterShadow(shadowMode),
            display: "block",
            ...maskStyle,
          }}
        />
      </div>
    );
  }

  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        height: heightPx,
        width: "auto",
        transform: `translate(-50%, -50%)${rot}${flip}`,
        filter: resolveCharacterShadow(shadowMode),
        pointerEvents: "none",
        ...maskStyle,
        ...style,
      }}
    />
  );
};

// ============================================================================
// #10: FADE TO BLACK (Linear fade-to-black outro overlay, default FADE_TO_BLACK_SEC)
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

// ============================================================================
// PROMOTED FROM fares_ref_3_mosques (100% backward compatible)
// Standalone wrappers + 6 Brand-New Primitives
// ============================================================================

// ----------------------------------------------------------------------------
// WRAPPER: FeatheredCutout (soft bottom alpha fade for dark studio blends)
// ----------------------------------------------------------------------------
export const FeatheredCutout: React.FC<{
  src: string;
  width: number | string;
  height?: number | string;
  bottomFeatherPct?: number;
  style?: React.CSSProperties;
}> = ({ src, width, height, bottomFeatherPct = BOTTOM_FEATHER_DEFAULT_PCT, style }) => {
  const solidStop = Math.max(0, 100 - bottomFeatherPct);
  const mask = `linear-gradient(to bottom, #000000 0%, #000000 ${solidStop}%, transparent 100%)`;
  return (
    <Img
      src={src}
      style={{
        width,
        height: height ?? "auto",
        objectFit: "contain",
        display: "block",
        WebkitMaskImage: mask,
        maskImage: mask,
        ...style,
      }}
    />
  );
};

// ----------------------------------------------------------------------------
// WRAPPER: SelfGlowWrapper (multi-band color-matched outer halo behind child)
// ----------------------------------------------------------------------------
export const SelfGlowWrapper: React.FC<{
  selfGlowBlurPx?: number;
  glowOpacity?: number;
  glowScale?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  selfGlowBlurPx = SELF_GLOW_BLUR_PX,
  glowOpacity = 0.85,
  glowScale = 1.06,
  style,
  children,
}) => {
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      {selfGlowBlurPx > 0 && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            filter: `blur(${selfGlowBlurPx}px) saturate(1.25)`,
            opacity: glowOpacity,
            transform: `scale(${glowScale})`,
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          {children}
        </div>
      )}
      <div style={{ position: "relative", width: "100%", height: "100%", zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// WRAPPER: WhiteCardFlashWipe (T4 signature solid #FCFCFC card wipe)
// ----------------------------------------------------------------------------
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

// ----------------------------------------------------------------------------
// #11: HorizonStackReveal
// 3-layer masked Z-depth horizon stack (Foreground -> Midground -> Background).
// ----------------------------------------------------------------------------
export const HorizonStackReveal: React.FC<{
  flagWidthPx: number;
  flagHeightPx: number;
  flagTopPx: number;
  flagCenterXPx: number;
  midgroundTopPx?: number;
  midgroundHeightPx?: number;
  midgroundWidthPx?: number;
  midgroundOpacity?: number;
  backgroundTopPx?: number;
  backgroundHeightPx?: number;
  backgroundWidthPx?: number;
  backgroundOpacity?: number;
  midgroundLayer: React.ReactNode;
  backgroundLayer: React.ReactNode;
  foregroundLayer: React.ReactNode;
}> = ({
  flagWidthPx,
  flagHeightPx,
  flagTopPx,
  flagCenterXPx,
  midgroundTopPx = 0,
  midgroundHeightPx = 120,
  midgroundWidthPx = 400,
  midgroundOpacity = 1,
  backgroundTopPx = 0,
  backgroundHeightPx = 220,
  backgroundWidthPx = 300,
  backgroundOpacity = 1,
  midgroundLayer,
  backgroundLayer,
  foregroundLayer,
}) => {
  const maskHeight = Math.max(0, flagTopPx + 4);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: maskHeight,
          overflow: "hidden",
          zIndex: 1,
        }}
      >
        {backgroundOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: flagCenterXPx - backgroundWidthPx / 2,
              top: backgroundTopPx,
              width: backgroundWidthPx,
              height: backgroundHeightPx,
              opacity: backgroundOpacity,
              zIndex: 1,
            }}
          >
            {backgroundLayer}
          </div>
        )}
        {midgroundOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: flagCenterXPx - midgroundWidthPx / 2,
              top: midgroundTopPx,
              width: midgroundWidthPx,
              height: midgroundHeightPx,
              opacity: midgroundOpacity,
              zIndex: 2,
            }}
          >
            {midgroundLayer}
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: flagCenterXPx - flagWidthPx / 2,
          top: flagTopPx,
          width: flagWidthPx,
          height: flagHeightPx,
          zIndex: 3,
        }}
      >
        {foregroundLayer}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// #12: DocumentHighlightCard
// Scanned manuscript evidence card with hollow highlight boxes & highlighter bar.
// ----------------------------------------------------------------------------
export type DocBoxHighlight = {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  color: string;
  atFrame: number;
  durationFrames?: number;
  strokeWidthPx?: number;
};

export type DocMarkerHighlight = {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  color?: string;
  atFrame: number;
  durationFrames?: number;
  opacity?: number;
};

export const DocumentHighlightCard: React.FC<{
  heading: string;
  headingTopPct?: number;
  headingFontSize?: number;
  headingFontFamily?: string;
  headingColor?: string;
  docSrc: string;
  cardTopPct?: number;
  cardWidthPct?: number;
  cardHeightPct?: number;
  highlighterFill?: string;
  boxes?: DocBoxHighlight[];
  markers?: DocMarkerHighlight[];
  style?: React.CSSProperties;
}> = ({
  heading,
  headingTopPct = 19.5,
  headingFontSize = 72,
  headingFontFamily = FONT_AR,
  headingColor = "#FFFCE7",
  docSrc,
  cardTopPct = 26.2,
  cardWidthPct = 56,
  cardHeightPct,
  highlighterFill = "#F5F722",
  boxes = [],
  markers = [],
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const defaultMarkerDur = Math.max(1, Math.round(8 * (fps / 30)));
  const defaultBoxDur = Math.max(1, Math.round(7 * (fps / 30)));

  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${headingTopPct}%`,
          textAlign: "center",
          fontFamily: headingFontFamily,
          fontWeight: 700,
          fontSize: headingFontSize,
          color: headingColor,
          direction: "rtl",
          lineHeight: 1.15,
          textShadow: "0 6px 24px rgba(0,0,0,0.45)",
          whiteSpace: "nowrap",
        }}
      >
        {heading}
      </div>

      <div
        style={{
          position: "absolute",
          left: `${(100 - cardWidthPct) / 2}%`,
          top: `${cardTopPct}%`,
          width: `${cardWidthPct}%`,
          height: cardHeightPct !== undefined ? `${cardHeightPct}%` : undefined,
          boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
          backgroundColor: STUDIO_WHITE,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <Img
            src={docSrc}
            style={{
              width: "100%",
              height: cardHeightPct !== undefined ? "100%" : "auto",
              objectFit: "cover",
              display: "block",
            }}
          />

          {markers.map((m, idx) => {
            const p = interpolate(
              frame,
              [m.atFrame, m.atFrame + (m.durationFrames ?? defaultMarkerDur)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: heavyEaseOut }
            );
            if (p <= 0.01) return null;
            return (
              <div
                key={`m-${idx}`}
                style={{
                  position: "absolute",
                  left: `${m.xPct}%`,
                  top: `${m.yPct}%`,
                  width: `${m.wPct}%`,
                  height: `${m.hPct}%`,
                  backgroundColor: m.color ?? highlighterFill,
                  mixBlendMode: "multiply",
                  opacity: (m.opacity ?? 0.55) * p,
                  transformOrigin: "right center",
                  transform: `scaleX(${p.toFixed(3)})`,
                  pointerEvents: "none",
                }}
              />
            );
          })}

          {boxes.map((b, idx) => {
            const p = interpolate(
              frame,
              [b.atFrame, b.atFrame + (b.durationFrames ?? defaultBoxDur)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: heavyEaseOut }
            );
            if (p <= 0.01) return null;
            return (
              <div
                key={`b-${idx}`}
                style={{
                  position: "absolute",
                  left: `${b.xPct}%`,
                  top: `${b.yPct}%`,
                  width: `${b.wPct}%`,
                  height: `${b.hPct}%`,
                  border: `${b.strokeWidthPx ?? 3}px solid ${b.color}`,
                  boxSizing: "border-box",
                  opacity: p,
                  transform: `scale(${lerp(1.06, 1.0, p).toFixed(3)})`,
                  boxShadow: `0 0 10px ${b.color}55`,
                  pointerEvents: "none",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// #13: PortraitQuoteSwapCard
// Layered portrait quote card + navy banner + rule + mid-shot grayscale & quote swap.
// ----------------------------------------------------------------------------
export const PortraitQuoteSwapCard: React.FC<{
  heading: string;
  headingTopPct?: number;
  headingColor?: string;
  bgDocSrc: string;
  portraitSrc: string;
  nameTitle: string;
  nameLine: string;
  quote1: string;
  quote2: string;
  navyBannerColor?: string;
  quoteBodyColor?: string;
  ruleGradient?: string;
  swapStartFrame?: number;
  swapEndFrame?: number;
}> = ({
  heading,
  headingTopPct = 15.8,
  headingColor = "#FFFCE7",
  bgDocSrc,
  portraitSrc,
  nameTitle,
  nameLine,
  quote1,
  quote2,
  navyBannerColor = "#1E1916",
  quoteBodyColor = "#FDFCFF",
  ruleGradient = "linear-gradient(90deg, #6E1C28 0%, #F5F6E1 35%, #F5F6E1 65%, #6E1C28 100%)",
  swapStartFrame = 30,
  swapEndFrame,
}) => {
  const frame = useCurrentFrame();
  const resolvedSwapEnd = swapEndFrame ?? swapStartFrame + 3;

  const swapP = interpolate(frame, [swapStartFrame, resolvedSwapEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const swapBlur =
    frame >= swapStartFrame - 1 && frame <= resolvedSwapEnd + 2
      ? Math.sin(
          interpolate(frame, [swapStartFrame - 1, resolvedSwapEnd + 2], [0, Math.PI], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        ) * 5.5
      : 0;

  const isSecond = swapP >= 0.5;
  const grayscaleAmt = swapP * 0.92;
  const contrastBoost = lerp(1.0, 1.08, swapP);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        filter: swapBlur > 0.2 ? `blur(${swapBlur.toFixed(2)}px)` : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${headingTopPct}%`,
          textAlign: "center",
          fontFamily: FONT_QURAN,
          fontWeight: 700,
          fontSize: 98,
          color: headingColor,
          direction: "rtl",
          lineHeight: 1.12,
          textShadow: "0 6px 24px rgba(0,0,0,0.48)",
          whiteSpace: "nowrap",
        }}
      >
        {heading}
      </div>

      <div
        style={{
          position: "absolute",
          left: "14.5%",
          top: "25.2%",
          width: "70.5%",
          height: "57.8%",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          backgroundColor: "#E6E4DF",
        }}
      >
        <Img
          src={bgDocSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            filter: "brightness(0.86)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: "14.5%",
          top: "27.4%",
          width: "71.0%",
          backgroundColor: STUDIO_WHITE,
          padding: "8px 8px 0 8px",
          boxSizing: "border-box",
          boxShadow: "0 28px 80px rgba(0,0,0,0.62)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: 604,
            overflow: "hidden",
            backgroundColor: "#111",
          }}
        >
          <Img
            src={portraitSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block",
              filter: `grayscale(${grayscaleAmt.toFixed(3)}) contrast(${contrastBoost.toFixed(3)})`,
            }}
          />
        </div>

        <div
          style={{
            width: "100%",
            height: 5,
            background: ruleGradient,
          }}
        />

        <div
          style={{
            width: "100%",
            backgroundColor: navyBannerColor,
            padding: "12px 16px 14px 16px",
            boxSizing: "border-box",
            textAlign: "center",
            direction: "rtl",
            color: "#FFFFFF",
            fontFamily: FONT_QURAN,
          }}
        >
          <div style={{ fontSize: 34, lineHeight: 1.25, opacity: 0.95 }}>
            {nameTitle}
          </div>
          <div style={{ fontSize: 38, lineHeight: 1.25, fontWeight: 700 }}>
            {nameLine}
          </div>
        </div>

        <div
          style={{
            width: "100%",
            backgroundColor: quoteBodyColor,
            padding: "18px 22px 22px 22px",
            boxSizing: "border-box",
            direction: "rtl",
            textAlign: "right",
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 31,
            lineHeight: 1.48,
            color: "#111111",
            minHeight: 162,
          }}
        >
          {isSecond ? quote2 : quote1}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// #14: RadialZoomThroughCut
// Fast radial zoom-blur streak explosion into the next shot (T1 / T2).
// ----------------------------------------------------------------------------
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

// ----------------------------------------------------------------------------
// #15: PixelateRegionOverlay
// Deterministic parent-locked mosaic censorship grid (S03 / S10).
// ----------------------------------------------------------------------------
export const PixelateRegionOverlay: React.FC<{
  regions: Array<{
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
    rotateDeg?: number;
  }>;
  blockSizePx?: number;
  opacity?: number;
}> = ({ regions, blockSizePx = 16, opacity = 0.22 }) => {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {regions.map((r, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${r.leftPct}%`,
            top: `${r.topPct}%`,
            width: `${r.widthPct}%`,
            height: `${r.heightPct}%`,
            transform: r.rotateDeg ? `rotate(${r.rotateDeg}deg)` : undefined,
            transformOrigin: "center center",
            backdropFilter: `blur(${Math.max(0.5, blockSizePx * 0.14).toFixed(1)}px)`,
            WebkitBackdropFilter: `blur(${Math.max(0.5, blockSizePx * 0.14).toFixed(1)}px)`,
            backgroundImage: [
              `repeating-linear-gradient(0deg, rgba(20,20,20,${opacity}) 0px, rgba(20,20,20,${opacity}) ${blockSizePx}px, rgba(75,75,75,${opacity * 0.6}) ${blockSizePx}px, rgba(75,75,75,${opacity * 0.6}) ${blockSizePx * 2}px)`,
              `repeating-linear-gradient(90deg, rgba(15,15,15,${opacity}) 0px, rgba(15,15,15,${opacity}) ${blockSizePx}px, rgba(95,95,95,${opacity * 0.55}) ${blockSizePx}px, rgba(95,95,95,${opacity * 0.55}) ${blockSizePx * 2}px)`,
            ].join(", "),
            mixBlendMode: "overlay",
            borderRadius: 4,
          }}
        />
      ))}
    </div>
  );
};

// ----------------------------------------------------------------------------
// #16: DiagonalPropFlyIn
// Parametric diagonal projectile fly-in with auto-tangent rotation + heavyEaseOut.
// ----------------------------------------------------------------------------
export const DiagonalPropFlyIn: React.FC<{
  src: string;
  startFrame: number;
  endFrame: number;
  startXPct: number;
  startYPct: number;
  endXPct: number;
  endYPct: number;
  widthPx: number;
  assetNaturalAngleDeg?: number;
  extraRotateDeg?: number;
  motionBlurMax?: number;
  style?: React.CSSProperties;
}> = ({
  src,
  startFrame,
  endFrame,
  startXPct,
  startYPct,
  endXPct,
  endYPct,
  widthPx,
  assetNaturalAngleDeg = 140,
  extraRotateDeg = 0,
  motionBlurMax = 6,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });
  const pPrev = interpolate(frame - 1, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: heavyEaseOut,
  });

  const cx = lerp((startXPct / 100) * VIDEO_WIDTH, (endXPct / 100) * VIDEO_WIDTH, p);
  const cy = lerp((startYPct / 100) * VIDEO_HEIGHT, (endYPct / 100) * VIDEO_HEIGHT, p);

  const impactAge = Math.max(0, frame - endFrame) * (30 / fps);
  const tremor =
    frame > endFrame
      ? Math.sin(impactAge * 1.15) * Math.exp(-impactAge * 0.14) * 2.5
      : 0;

  const dx = ((endXPct - startXPct) / 100) * VIDEO_WIDTH;
  const dy = ((endYPct - startYPct) / 100) * VIDEO_HEIGHT;
  const tangentDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const rotateDeg = tangentDeg - assetNaturalAngleDeg + extraRotateDeg;

  const speed = Math.abs(p - pPrev) * (fps / 30) * 18;
  const blur = Math.min(motionBlurMax, speed * 5.0);

  return (
    <div
      style={{
        position: "absolute",
        left: cx + tremor,
        top: cy + tremor * 0.6,
        width: widthPx,
        transform: `translate(-50%, -50%) rotate(${rotateDeg.toFixed(2)}deg)`,
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      <Img src={src} style={{ width: "100%", height: "auto", display: "block" }} />
    </div>
  );
};
