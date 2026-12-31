import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  band,
  BOTTOM_FEATHER_DEFAULT_PCT,
  CharacterShadowMode,
  COLORS,
  heavyEaseOut,
  lerp,
  midSmooth,
  OTS_SEC,
  prog,
  sanitizeSvgId,
  SELF_GLOW_BLUR_PX,
  softOut,
  SPRING_MID,
} from "./tokens";
import { DirectionalBlurFilter } from "./Transitions";

// ============================================================================
// CHARACTER SHADOW MODE HELPER
// ============================================================================
export function resolveCharacterShadow(mode: CharacterShadowMode): string | undefined {
  if (mode === "none") return undefined;
  if (mode === "directional") {
    return "drop-shadow(7px 11px 22px rgba(0,0,0,0.26))";
  }
  return "drop-shadow(0 0 28px rgba(255,255,255,0.42)) drop-shadow(8px 12px 24px rgba(0,0,0,0.3))";
}

// ============================================================================
// FEATHERED CUTOUT (Single source of truth for bottom alpha feathering)
// ============================================================================
export const FeatheredCutout: React.FC<{
  src: string;
  width: number | string;
  height?: number | string;
  bottomFeatherPct?: number;
  style?: React.CSSProperties;
}> = ({ src, width, height, bottomFeatherPct = BOTTOM_FEATHER_DEFAULT_PCT, style }) => {
  const hasFeather = bottomFeatherPct > 0;
  const solidStop = Math.max(0, 100 - bottomFeatherPct);
  const mask = hasFeather
    ? `linear-gradient(to bottom, #000000 0%, #000000 ${solidStop}%, transparent 100%)`
    : undefined;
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

// ============================================================================
// SELF-GLOW WRAPPER (Single source of truth for color-matched outer halos)
// ============================================================================
export const SelfGlowWrapper: React.FC<{
  selfGlowBlurPx?: number;
  glowOpacity?: number;
  glowScale?: number;
  style?: React.CSSProperties;
  foregroundStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  selfGlowBlurPx = SELF_GLOW_BLUR_PX,
  glowOpacity = 0.85,
  glowScale = 1.06,
  style,
  foregroundStyle,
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
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          zIndex: 1,
          ...foregroundStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// CHARACTER POSE SWAP (Emotion-driven multi-pose + flipX gaze-turn swap)
// Delegates bottomFeatherPct & selfGlowBlurPx to FeatheredCutout / SelfGlowWrapper.
// ============================================================================
export const CharacterPoseSwap: React.FC<{
  poseASrc: string;
  poseBSrc: string;
  pose: "A" | "B";
  cx: number;
  cy: number;
  heightPx: number;
  flipX?: boolean;
  rotateDeg?: number;
  shadowMode?: CharacterShadowMode;
  bottomFeatherPct?: number;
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
  const shadowFilter = resolveCharacterShadow(shadowMode);

  if (selfGlowBlurPx > 0) {
    const baseImg =
      bottomFeatherPct !== undefined && bottomFeatherPct > 0 ? (
        <FeatheredCutout
          src={src}
          width="auto"
          height={heightPx}
          bottomFeatherPct={bottomFeatherPct}
        />
      ) : (
        <Img
          src={src}
          style={{
            height: heightPx,
            width: "auto",
            display: "block",
          }}
        />
      );

    return (
      <SelfGlowWrapper
        selfGlowBlurPx={selfGlowBlurPx}
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%)${rot}${flip}`,
          pointerEvents: "none",
          ...style,
        }}
        foregroundStyle={shadowFilter ? { filter: shadowFilter } : undefined}
      >
        {baseImg}
      </SelfGlowWrapper>
    );
  }

  const sharedStyle: React.CSSProperties = {
    position: "absolute",
    left: cx,
    top: cy,
    transform: `translate(-50%, -50%)${rot}${flip}`,
    filter: shadowFilter,
    pointerEvents: "none",
    ...style,
  };

  if (bottomFeatherPct !== undefined && bottomFeatherPct > 0) {
    return (
      <FeatheredCutout
        src={src}
        width="auto"
        height={heightPx}
        bottomFeatherPct={bottomFeatherPct}
        style={sharedStyle}
      />
    );
  }

  return (
    <Img
      src={src}
      style={{
        height: heightPx,
        width: "auto",
        ...sharedStyle,
      }}
    />
  );
};

// ============================================================================
// THOUGHT BUBBLE POP (Sequential dot1 -> dot2 -> scalloped cloud pop-in)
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
// POP ASSET (Free-floating transparent PNG — ZERO boxes or frames!)
// Delegates bottomFeatherPct & selfGlowBlurPx to FeatheredCutout / SelfGlowWrapper.
// Applies drop-shadow ONCE on the outer container (never doubled or stripped).
// ============================================================================
export const PopAsset: React.FC<{
  src: string;
  at: number;
  fadeOutAt?: number;
  height: number;
  left?: number | string;
  right?: number;
  top?: number;
  bottom?: number;
  center?: boolean;
  rotate?: number;
  glow?: string;
  shadowMode?: CharacterShadowMode;
  fromX?: number;
  fromY?: number;
  blurStrength?: number;
  bottomFeatherPct?: number;
  selfGlowBlurPx?: number;
  zIndex?: number;
}> = ({
  src,
  at,
  fadeOutAt,
  height,
  left,
  right,
  top,
  bottom,
  center = false,
  rotate = 0,
  glow = "rgba(245,216,168,0.22)",
  shadowMode = "glow",
  fromX = 0,
  fromY = 0,
  blurStrength = 0,
  bottomFeatherPct,
  selfGlowBlurPx = 0,
  zIndex = 16,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = sanitizeSvgId(React.useId());
  const t = frame / fps;

  if (t < at - 0.04) return null;
  const exitOp =
    fadeOutAt !== undefined ? 1 - prog(t, fadeOutAt, fadeOutAt + 0.18, softOut) : 1;
  if (exitOp < 0.01) return null;

  const hasFlyIn = fromX !== 0 || fromY !== 0;
  const p = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: SPRING_MID,
  });
  const op = prog(t, at, at + 0.18, softOut) * exitOp;
  const sc = hasFlyIn ? lerp(0.92, 1.0, p) : 0.8 + 0.2 * p;
  const dx = hasFlyIn ? lerp(fromX, 0, p) : 0;
  const dy = hasFlyIn ? lerp(fromY, 0, p) : (1 - p) * 28;

  const dropFilter =
    shadowMode === "none"
      ? undefined
      : shadowMode === "directional"
        ? resolveCharacterShadow("directional")
        : `drop-shadow(0 0 28px ${glow}) drop-shadow(0 22px 34px rgba(0,0,0,0.58))`;

  const outerStyle: React.CSSProperties = {
    position: "absolute",
    left: center ? "50%" : left,
    right: center ? undefined : right,
    top,
    bottom,
    opacity: op,
    transform: `${center ? "translateX(-50%) " : ""}translateZ(var(--cam-pop-z, 0px))${hasFlyIn ? ` translateX(${dx.toFixed(1)}px)` : ""} translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${rotate}deg)`,
    filter: dropFilter,
    zIndex,
  };

  const imgNode =
    bottomFeatherPct !== undefined && bottomFeatherPct > 0 ? (
      <FeatheredCutout
        src={staticFile(src)}
        width="auto"
        height={height}
        bottomFeatherPct={bottomFeatherPct}
      />
    ) : (
      <Img
        src={staticFile(src)}
        style={{ height, width: "auto", display: "block" }}
      />
    );

  const assetNode =
    selfGlowBlurPx > 0 ? (
      <SelfGlowWrapper selfGlowBlurPx={selfGlowBlurPx}>
        {imgNode}
      </SelfGlowWrapper>
    ) : (
      imgNode
    );

  if (hasFlyIn && blurStrength > 0) {
    const pPrev = spring({
      frame: Math.max(0, frame - 1 - Math.round(at * fps)),
      fps,
      config: SPRING_MID,
    });
    const fpsNorm = fps / 60;
    const vx = Math.abs(fromX * (p - pPrev) * fpsNorm);
    const vy = Math.abs(fromY * (p - pPrev) * fpsNorm);

    return (
      <DirectionalBlurFilter
        filterId={`pop_${uid}`}
        blurX={Math.min(24, vx * blurStrength)}
        blurY={Math.min(24, vy * blurStrength)}
        style={outerStyle}
      >
        {assetNode}
      </DirectionalBlurFilter>
    );
  }

  return <div style={outerStyle}>{assetNode}</div>;
};

// ============================================================================
// OVER-THE-SHOULDER HERO (0.55s locked foreground OTS entrance)
// ============================================================================
export const OverTheShoulderHero: React.FC<{
  src?: string;
  progress?: number;
  startSec?: number;
  endSec?: number;
  otsSec?: number;
  height?: number;
  fromX?: number;
  toX?: number;
  bottom?: number;
  zIndex?: number;
}> = ({
  src = "assets/hero_back_ots.png",
  progress,
  startSec,
  endSec,
  otsSec = OTS_SEC,
  height = 900,
  fromX = -360,
  toX = -25,
  bottom = 0,
  zIndex = 22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let p = progress ?? 0;
  if (progress === undefined && startSec !== undefined) {
    if (endSec !== undefined) {
      p = band(t, startSec, startSec + otsSec, endSec - otsSec, endSec);
    } else {
      p = prog(t, startSec, startSec + otsSec, midSmooth);
    }
  }

  if (p <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: lerp(fromX, toX, p),
        bottom,
        opacity: p,
        filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.72))",
        zIndex,
        pointerEvents: "none",
      }}
    >
      <Img src={staticFile(src)} style={{ height, width: "auto" }} />
    </div>
  );
};

// ============================================================================
// PROHIBITION STAMP (Vector red prohibition circle + slash, unique SVG IDs)
// ============================================================================
export const ProhibitionStamp: React.FC<{
  size?: number;
  progress?: number;
  left?: number | string;
  top?: number | string;
  variant?: "filled" | "outlined" | "classic" | "glossy3d";
  slamFromScale?: number;
  slamStartFrame?: number;
  settleFrame?: number;
  aspectY?: number;
  blurStrength?: number;
  filterId?: string;
  zIndex?: number;
}> = ({
  size = 165,
  progress,
  left = "50%",
  top = "12.7%",
  variant = "filled",
  slamFromScale,
  slamStartFrame,
  settleFrame,
  aspectY = 0.88,
  blurStrength = 85,
  filterId,
  zIndex = 20,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = sanitizeSvgId(React.useId());
  const svgBaseId = `prohib_${filterId ? `${sanitizeSvgId(filterId)}_` : ""}${uid}`;

  const useSlamFrames =
    slamStartFrame !== undefined && settleFrame !== undefined;

  if (useSlamFrames && frame < slamStartFrame) return null;

  let p = progress ?? 1;
  let slamBlur = 0;

  if (useSlamFrames) {
    const fpsNorm = fps / 60;
    p = interpolate(frame, [slamStartFrame, settleFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    const pPrev = interpolate(frame - 1, [slamStartFrame, settleFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: heavyEaseOut,
    });
    const vel = Math.abs(p - pPrev) * fpsNorm;
    const impactFrames = Math.max(1, Math.round(5 * fpsNorm));
    slamBlur =
      variant === "glossy3d"
        ? frame < slamStartFrame + impactFrames
          ? Math.max(8, vel * (blurStrength + 10))
          : Math.min(18, vel * blurStrength)
        : 0;
  }

  const resolvedOp = useSlamFrames
    ? Math.min(1, (frame - slamStartFrame + 1) / Math.max(1, Math.round(3 * (fps / 60))))
    : p;

  if (!useSlamFrames && p <= 0.05) return null;

  const isGlossy = variant === "glossy3d";
  const resolvedScale =
    slamFromScale !== undefined
      ? lerp(slamFromScale, 1.0, p)
      : isGlossy
        ? lerp(1.65, 1.0, p)
        : 0.7 + 0.35 * p;

  if (isGlossy) {
    const gradId = (name: string) => `${svgBaseId}_${name}`;
    return (
      <DirectionalBlurFilter
        filterId={svgBaseId}
        blurX={slamBlur}
        blurY={slamBlur}
        style={{
          position: "absolute",
          left,
          top,
          width: size,
          height: size,
          opacity: resolvedOp,
          transform: `translate(-50%, -50%) scale(${resolvedScale.toFixed(4)}) scale(1, ${aspectY})`,
          transformOrigin: "50% 50%",
          zIndex,
          pointerEvents: "none",
        }}
      >
        <svg viewBox="0 0 240 240" width={size} height={size} style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id={gradId("core")} x1="20%" y1="10%" x2="85%" y2="92%">
              <stop offset="0%" stopColor="#F14E2A" />
              <stop offset="28%" stopColor="#E74020" />
              <stop offset="65%" stopColor="#DE2A05" />
              <stop offset="100%" stopColor="#B81E00" />
            </linearGradient>
            <linearGradient id={gradId("spec")} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFD2C4" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#FF7C5A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E74020" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradId("rim")} x1="15%" y1="15%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#FF5F3A" />
              <stop offset="55%" stopColor="#C02100" />
              <stop offset="100%" stopColor="#7C1100" />
            </linearGradient>
            <filter id={gradId("shadow")} x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="4" dy="8" stdDeviation="7" floodColor="#3A0A00" floodOpacity="0.34" />
            </filter>
            <mask id={gradId("mask")}>
              <rect width="240" height="240" fill="black" />
              <circle cx="120" cy="120" r="102" fill="white" />
              <circle cx="120" cy="120" r="76" fill="black" />
              <g transform="rotate(42 120 120)">
                <rect x="26" y="106" width="188" height="28" rx="6" fill="white" />
              </g>
            </mask>
          </defs>

          <g filter={`url(#${gradId("shadow")})`}>
            <g transform="translate(2, 5)" mask={`url(#${gradId("mask")})`}>
              <rect width="240" height="240" fill="#8D1400" />
            </g>
            <g mask={`url(#${gradId("mask")})`}>
              <rect width="240" height="240" fill={`url(#${gradId("core")})`} />
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke={`url(#${gradId("rim")})`}
                strokeWidth="6"
              />
              <circle
                cx="120"
                cy="120"
                r="76"
                fill="none"
                stroke="#8C1500"
                strokeWidth="5"
                opacity="0.55"
              />
              <path
                d="M 42 84 A 86 86 0 0 1 164 36"
                fill="none"
                stroke={`url(#${gradId("spec")})`}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <g transform="rotate(42 120 120)">
                <rect
                  x="34"
                  y="108"
                  width="172"
                  height="9"
                  rx="4.5"
                  fill={`url(#${gradId("spec")})`}
                />
              </g>
            </g>
          </g>
        </svg>
      </DirectionalBlurFilter>
    );
  }

  const isOutlined = variant === "outlined";

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translate(-50%, -50%) scale(${resolvedScale.toFixed(3)})`,
        opacity: resolvedOp,
        zIndex,
        pointerEvents: "none",
      }}
    >
      {!isOutlined ? (
        <svg width={size} height={size} viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="rgba(210,52,52,0.18)"
            stroke={COLORS.crimson}
            strokeWidth="12"
          />
          <line
            x1="26"
            y1="26"
            x2="94"
            y2="94"
            stroke={COLORS.crimson}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg width={size} height={size} viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="#1C120C"
            strokeWidth="26"
          />
          <line
            x1="44"
            y1="44"
            x2="156"
            y2="156"
            stroke="#1C120C"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke={COLORS.crimson}
            strokeWidth="18"
          />
          <line
            x1="44"
            y1="44"
            x2="156"
            y2="156"
            stroke={COLORS.crimson}
            strokeWidth="18"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};
