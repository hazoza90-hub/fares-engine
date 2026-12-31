import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLORS,
  FONT_AR,
  FONT_EN,
  FONT_QURAN,
  heavyEaseOut,
  lerp,
  STUDIO_WHITE,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "../../engine";

// ============================================================================
// BENCHMARK-ONLY ONE-OFF PRIMITIVES
// Isolated from src/engine/ so core engine stays focused on channel videos.
// Used exclusively by Bench3ncczDub, BenchFaresNiqab, BenchFaresMosques.
// ============================================================================

function tileHash(c: number, r: number, seed = 17): number {
  let h = (c * 374761393 + r * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

// ============================================================================
// STACKED EMPHASIS LIST (Benchmark-only — banned for channel videos)
// ============================================================================
/** @deprecated Benchmark-only stacked list (BANNED for channel videos). Use PerWordBlurText / ConnectedBilingualBlock instead. */
export const StackedEmphasisList: React.FC<{
  words: Array<{ text: string; atFrame: number }>;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  rightX: number;
  topY: number;
  lineGap?: number;
  textShadow?: string;
  zIndex?: number;
}> = ({
  words,
  fontFamily = FONT_QURAN,
  fontSize = 104,
  fontWeight = 400,
  color = "#FDFDFF",
  rightX,
  topY,
  lineGap = 112,
  textShadow = "0 3px 10px rgba(0,0,0,0.22)",
  zIndex,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const revealFrames = Math.max(1, Math.round(8 * (fps / 60)));

  return (
    <div
      style={{
        position: "absolute",
        right: 1080 - rightX,
        top: topY,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        direction: "rtl",
        zIndex,
      }}
    >
      {words.map((w, i) => {
        if (frame < w.atFrame) return null;
        const p = interpolate(frame, [w.atFrame, w.atFrame + revealFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: heavyEaseOut,
        });
        const dy = lerp(18, 0, p);
        return (
          <div
            key={i}
            style={{
              fontFamily,
              fontWeight,
              fontSize,
              lineHeight: `${lineGap}px`,
              color,
              opacity: p,
              transform: `translateY(${dy.toFixed(1)}px)`,
              textShadow,
              whiteSpace: "nowrap",
            }}
          >
            {w.text}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// PIXEL SHATTER OVERLAY
// ============================================================================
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
// GLOW PILL MORPH (Speech pill -> blur-morph -> ticking analog clock -> exit)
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
  centerXKeys: Array<[number, number]>;
  centerYKeys: Array<[number, number]>;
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
// FRAMED MEDIA CARD EXPAND (Vertical framed card -> full-bleed / letterbox)
// FPS-normalized frame intervals preserving exact 30fps benchmark timing.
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
  const { fps } = useVideoConfig();
  const fScale = fps / 30;
  const wDur = Math.max(1, Math.round(7 * fScale));
  const hTail = Math.max(1, Math.round(6 * fScale));
  const whiteDur = Math.max(1, Math.round(4 * fScale));

  const pW = interpolate(frame, [expandStartFrame, expandStartFrame + wDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
  });
  const pH = interpolate(frame, [expandStartFrame + wDur, expandEndFrame + hTail], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0.0, 0.25, 1.0),
  });

  const whiteOp = interpolate(frame, [expandStartFrame, expandStartFrame + whiteDur], [0, 1], {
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
// RADIAL ACCUSATION RIG (4 corner pointing hands + rotated labels + top icon)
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
  driftDirX: number;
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
// COMMENT BUBBLE CARD + EXCLAMATION BLOOM (Social reply cards + glowing !)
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
// HORIZON STACK REVEAL (3-layer masked Z-depth horizon stack)
// ============================================================================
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

// ============================================================================
// DOCUMENT HIGHLIGHT CARD (Evidence card with boxes & highlighter markers)
// ============================================================================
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

// ============================================================================
// PORTRAIT QUOTE SWAP CARD (FPS-normalized, preserving exact 30fps timing)
// ============================================================================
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
  const { fps } = useVideoConfig();
  const fScale = fps / 30;
  const resolvedSwapEnd = swapEndFrame ?? swapStartFrame + Math.max(1, Math.round(3 * fScale));
  const blurLead = Math.max(1, Math.round(1 * fScale));
  const blurTail = Math.max(1, Math.round(2 * fScale));

  const swapP = interpolate(frame, [swapStartFrame, resolvedSwapEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const swapBlur =
    frame >= swapStartFrame - blurLead && frame <= resolvedSwapEnd + blurTail
      ? Math.sin(
          interpolate(
            frame,
            [swapStartFrame - blurLead, resolvedSwapEnd + blurTail],
            [0, Math.PI],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }
          )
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

// ============================================================================
// PIXELATE REGION OVERLAY (Parent-locked mosaic censorship grid)
// ============================================================================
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

// ============================================================================
// DIAGONAL PROP FLY-IN (Parametric projectile fly-in with auto-tangent rot)
// ============================================================================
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
