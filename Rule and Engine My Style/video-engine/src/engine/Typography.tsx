import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ArToken,
  band,
  COLORS,
  CREAM_BG,
  EnToken,
  FONT_AR,
  FONT_EN,
  FONT_QURAN,
  gentleSin,
  heavyEaseOut,
  InfoCardItem,
  lerp,
  midSmooth,
  prog,
  QuranWord,
  softOut,
  SPRING_MID,
  WORD_FADE_SEC,
} from "./tokens";

// ============================================================================
// TYPOGRAPHY 1: CONNECTED BILINGUAL BLOCK (Continuous LTR EN + Kinetic RTL AR)
// Never chops English into isolated tokens above each Arabic word.
// Never renders vertical word-under-word stacked columns.
// ============================================================================
export const ConnectedBilingualBlock: React.FC<{
  enTokens: EnToken[];
  arLines: ArToken[][];
  top: number;
  fadeOutAt?: number;
  enSize?: number;
  darkBg?: boolean;
  zIndex?: number;
}> = ({
  enTokens,
  arLines,
  top,
  fadeOutAt,
  enSize = 26,
  darkBg = true,
  zIndex = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const firstAt = Math.min(
    ...enTokens.map((e) => e.at),
    ...arLines.flat().map((a) => a.at)
  );
  if (t < firstAt - 0.05) return null;

  const exitOp =
    fadeOutAt !== undefined
      ? 1 - prog(t, fadeOutAt, fadeOutAt + WORD_FADE_SEC, softOut)
      : 1;
  if (exitOp < 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        right: 52,
        top,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 9,
        opacity: exitOp,
        transform: "translateZ(var(--cam-text-z, 0px))",
        zIndex,
      }}
    >
      {/* Continuous natural LTR English sentence */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          columnGap: 8,
          rowGap: 3,
          direction: "ltr",
        }}
      >
        {enTokens.map((w, i) => {
          const vis = t >= w.at;
          const op = vis ? prog(t, w.at, w.at + 0.14, softOut) : 0;
          const dy = vis ? (1 - prog(t, w.at, w.at + 0.15, softOut)) * 8 : 8;
          const enColor = darkBg
            ? w.neg || w.gold
              ? COLORS.gold
              : COLORS.creamTextSoft
            : w.gold
              ? COLORS.bronzeActive
              : COLORS.bronzeText;

          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: enSize,
                color: enColor,
                textShadow: darkBg
                  ? "0 3px 12px rgba(0,0,0,0.7)"
                  : "0 2px 8px rgba(42,25,16,0.10)",
                letterSpacing: "0.25px",
                opacity: op,
                transform: `translateY(${dy.toFixed(1)}px)`,
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>

      {/* Connected RTL Arabic kinetic lines */}
      {arLines.map((line, li) => (
        <div
          key={li}
          style={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            direction: "rtl",
            justifyContent: "center",
            alignItems: "center",
            columnGap: 16,
            rowGap: 6,
          }}
        >
          {line.map((w, wi) => {
            const vis = t >= w.at;
            const p = vis
              ? spring({
                  frame: Math.max(0, frame - Math.round(w.at * fps)),
                  fps,
                  config: SPRING_MID,
                })
              : 0;
            const op = vis ? prog(t, w.at, w.at + 0.15, softOut) : 0;
            const dy = (1 - p) * 15;
            const sc = 0.9 + 0.1 * p;

            const arColor = w.neg
              ? COLORS.creamText
              : w.gold
                ? darkBg
                  ? COLORS.gold
                  : COLORS.bronzeActive
                : darkBg
                  ? COLORS.creamText
                  : COLORS.darkText;

            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: w.size ?? 52,
                  color: arColor,
                  backgroundColor: w.neg ? COLORS.crimson : "transparent",
                  padding: w.neg ? "2px 22px 9px" : "0px",
                  borderRadius: w.neg ? 14 : 0,
                  boxShadow: w.neg
                    ? `0 0 28px ${COLORS.crimsonGlow}`
                    : undefined,
                  textDecoration: w.strike ? "line-through" : "none",
                  textDecorationColor: w.strike ? COLORS.crimson : undefined,
                  textDecorationThickness: w.strike ? "5px" : undefined,
                  textShadow: w.gold
                    ? darkBg
                      ? `0 0 26px ${COLORS.goldGlow}, 0 6px 18px rgba(0,0,0,0.68)`
                      : "0 2px 10px rgba(154,91,34,0.22)"
                    : darkBg
                      ? "0 6px 18px rgba(0,0,0,0.68)"
                      : "none",
                  lineHeight: 1.15,
                  opacity: op,
                  transform: `translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                  display: "inline-block",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// TYPOGRAPHY 2: EDITORIAL SIDE CALLOUT (Left or Right beside character)
// ============================================================================
export const SideEditorialCallout: React.FC<{
  enText: string;
  arWords: ArToken[];
  at: number;
  fadeOutAt: number;
  side: "left" | "right";
  offsetX?: number;
  top: number;
  maxWidth?: number;
  zIndex?: number;
}> = ({
  enText,
  arWords,
  at,
  fadeOutAt,
  side,
  offsetX = 72,
  top,
  maxWidth = 490,
  zIndex = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < at - 0.04) return null;
  const exitOp = 1 - prog(t, fadeOutAt, fadeOutAt + WORD_FADE_SEC, softOut);
  if (exitOp < 0.01) return null;

  const lineW = prog(t, at, at + 0.26, midSmooth);
  const enOp = prog(t, at, at + WORD_FADE_SEC, softOut);
  const isRight = side === "right";

  return (
    <div
      style={{
        position: "absolute",
        right: isRight ? offsetX : undefined,
        left: isRight ? undefined : offsetX,
        top,
        maxWidth,
        display: "flex",
        flexDirection: "column",
        alignItems: isRight ? "flex-end" : "flex-start",
        gap: 8,
        opacity: exitOp,
        transform: "translateZ(var(--cam-text-z, 0px))",
        zIndex,
      }}
    >
      <span
        style={{
          fontFamily: FONT_EN,
          fontWeight: 700,
          fontSize: 22,
          color: COLORS.gold,
          letterSpacing: "1.1px",
          textTransform: "uppercase",
          opacity: enOp,
          textShadow: "0 3px 10px rgba(0,0,0,0.65)",
          textAlign: isRight ? "right" : "left",
        }}
      >
        {enText}
      </span>
      <div
        style={{
          width: `${Math.round(lineW * 240)}px`,
          height: 3,
          borderRadius: 2,
          background: isRight
            ? `linear-gradient(90deg, rgba(245,216,168,0.0), ${COLORS.gold})`
            : `linear-gradient(270deg, rgba(245,216,168,0.0), ${COLORS.gold})`,
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          direction: "rtl",
          justifyContent: isRight ? "flex-start" : "flex-end",
          gap: 12,
          alignItems: "baseline",
        }}
      >
        {arWords.map((w, i) => {
          const vis = t >= w.at;
          const p = vis
            ? spring({
                frame: Math.max(0, frame - Math.round(w.at * fps)),
                fps,
                config: SPRING_MID,
              })
            : 0;
          const op = vis ? prog(t, w.at, w.at + 0.15, softOut) : 0;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: w.size ?? 54,
                color: w.neg
                  ? COLORS.creamText
                  : w.gold
                    ? COLORS.gold
                    : COLORS.creamText,
                backgroundColor: w.neg ? COLORS.crimson : "transparent",
                padding: w.neg ? "2px 18px 8px" : "0px",
                borderRadius: w.neg ? 12 : 0,
                textShadow: w.gold
                  ? `0 0 26px ${COLORS.goldGlow}, 0 6px 18px rgba(0,0,0,0.65)`
                  : "0 6px 18px rgba(0,0,0,0.65)",
                opacity: op,
                transform: `translateX(${((1 - p) * (isRight ? 22 : -22)).toFixed(1)}px) scale(${(0.9 + 0.1 * p).toFixed(3)})`,
                display: "inline-block",
                lineHeight: 1.15,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// TYPOGRAPHY 3: BEHIND-CHARACTER DEPTH LAYER (zIndex: 6 behind hero)
// ============================================================================
export const BehindHeroText: React.FC<{
  text: string;
  subEn?: string;
  at: number;
  fadeOutAt: number;
  top: number;
  size?: number;
  color?: string;
  opacityMax?: number;
  zIndex?: number;
}> = ({
  text,
  subEn,
  at,
  fadeOutAt,
  top,
  size = 155,
  color = COLORS.gold,
  opacityMax = 0.28,
  zIndex = 6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < at - 0.05 || t > fadeOutAt + 0.25) return null;
  const p = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: SPRING_MID,
  });
  const op = band(t, at, at + 0.22, fadeOutAt, fadeOutAt + 0.22) * opacityMax;
  if (op < 0.005) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: op,
        transform: `translateZ(var(--cam-behind-z, 0px)) scale(${(0.86 + 0.14 * p).toFixed(3)})`,
        zIndex,
        pointerEvents: "none",
      }}
    >
      {subEn && (
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: "8px",
            color,
            textTransform: "uppercase",
            marginBottom: -12,
          }}
        >
          {subEn}
        </span>
      )}
      <span
        style={{
          fontFamily: FONT_AR,
          fontWeight: 700,
          fontSize: size,
          color,
          direction: "rtl",
          lineHeight: 1.0,
          whiteSpace: "nowrap",
          textShadow: "0 12px 40px rgba(0,0,0,0.45)",
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ============================================================================
// TYPOGRAPHY 4: QURAN CARD (LOCKED — ZERO BORDERS, ZERO LINES, ZERO POINTER)
// Full-screen warm cream #F4EEE4 gradient, Amiri font, bronze #9A5B22 glow.
// ============================================================================
export const QuranCard: React.FC<{
  surahLabel: string;
  words: QuranWord[];
  translationEn?: string;
  startSec: number;
  endSec: number;
  fontSize?: number;
  zIndex?: number;
}> = ({
  surahLabel,
  words,
  translationEn,
  startSec,
  endSec,
  fontSize = 70,
  zIndex = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < startSec - 0.05 || t > endSec + 0.05) return null;

  const zoom = lerp(0.98, 1.07, prog(t, startSec, endSec, gentleSin));

  return (
    <AbsoluteFill style={{ background: CREAM_BG, zIndex }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 92px",
          gap: 36,
          transform: `scale(${zoom.toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_QURAN,
            fontWeight: 700,
            fontSize: 34,
            color: COLORS.bronzeText,
            letterSpacing: 1,
            direction: "rtl",
          }}
        >
          {surahLabel}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            direction: "rtl",
            gap: "10px 18px",
            fontFamily: FONT_QURAN,
            fontWeight: 700,
            fontSize,
            lineHeight: 1.72,
            textAlign: "center",
          }}
        >
          {words.map((qw, i) => {
            const active = t >= qw.startSec && t <= qw.endSec + 0.12;
            const spoken = t >= qw.startSec;
            return (
              <span
                key={i}
                style={{
                  color: active
                    ? COLORS.bronzeActive
                    : spoken
                      ? COLORS.darkText
                      : "rgba(42,25,16,0.42)",
                  textShadow: active
                    ? "0 0 28px rgba(154,91,34,0.45)"
                    : "none",
                  transform: `scale(${active ? 1.06 : 1})`,
                  display: "inline-block",
                }}
              >
                {qw.text}
              </span>
            );
          })}
        </div>

        {translationEn && (
          <div
            style={{
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 25,
              color: COLORS.bronzeText,
              textAlign: "center",
              maxWidth: 820,
              lineHeight: 1.48,
            }}
          >
            {translationEn}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// TYPOGRAPHY 5: HORIZONTAL INFO CARDS (Scholar quotes / multi-point lists)
// Thin gold border warm-cream cards sliding horizontally to spotlight active card.
// ============================================================================
export const HorizontalInfoCards: React.FC<{
  cards: InfoCardItem[];
  activeIndex: number;
  startSec?: number;
  fadeOutAt?: number;
  top?: number;
  cardWidth?: number;
  cardHeight?: number;
  gap?: number;
  zIndex?: number;
}> = ({
  cards,
  activeIndex,
  startSec = 0,
  fadeOutAt,
  top = 720,
  cardWidth = 560,
  cardHeight = 365,
  gap = 40,
  zIndex = 24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (t < startSec - 0.04) return null;
  const inOp = prog(t, startSec, startSec + 0.22, softOut);
  const outOp =
    fadeOutAt !== undefined
      ? 1 - prog(t, fadeOutAt, fadeOutAt + 0.18, softOut)
      : 1;
  const op = inOp * outOp;
  if (op < 0.01) return null;

  const clampedIdx = Math.max(0, Math.min(cards.length - 1, activeIndex));
  const step = cardWidth + gap;
  const trackX = 540 - (clampedIdx * step + cardWidth / 2);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        height: cardHeight + 60,
        overflow: "visible",
        opacity: op,
        transform: "translateZ(var(--cam-card-z, 0px))",
        zIndex,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap,
          transform: `translate3d(${trackX.toFixed(1)}px, 0px, 0px)`,
          transition: "none",
        }}
      >
        {cards.map((card, i) => {
          const active = Math.abs(i - clampedIdx) < 0.5;
          return (
            <div
              key={i}
              style={{
                width: cardWidth,
                height: cardHeight,
                borderRadius: 22,
                background: CREAM_BG,
                border: active
                  ? `3px solid ${COLORS.goldBorder}`
                  : `1.5px solid ${COLORS.goldBorderSoft}`,
                boxShadow: active
                  ? "0 26px 52px rgba(0,0,0,0.56), 0 0 36px rgba(245,216,168,0.28)"
                  : "0 16px 34px rgba(0,0,0,0.42)",
                padding: "26px 34px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                position: "relative",
                flexShrink: 0,
                transform: `scale(${active ? 1.04 : 0.92})`,
                opacity: active ? 1 : 0.72,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 11,
                  borderRadius: 14,
                  border: "1px solid rgba(168,125,65,0.4)",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_QURAN,
                    fontWeight: 700,
                    fontSize: 40,
                    color: COLORS.darkText,
                    direction: "rtl",
                  }}
                >
                  {card.titleAr}
                </span>
                <span
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 600,
                    fontSize: 18,
                    color: COLORS.bronzeText,
                  }}
                >
                  {card.meta ? `${card.titleEn} • ${card.meta}` : card.titleEn}
                </span>
              </div>
              <div
                style={{
                  width: 140,
                  height: 2,
                  background: `linear-gradient(90deg, transparent, ${COLORS.goldBorder}, transparent)`,
                }}
              />
              <div
                style={{
                  fontFamily: FONT_QURAN,
                  fontWeight: 700,
                  fontSize: 31,
                  color: COLORS.darkText,
                  direction: "rtl",
                  textAlign: "center",
                  lineHeight: 1.5,
                }}
              >
                «{card.bodyAr}»
              </div>
              <div
                style={{
                  fontFamily: FONT_EN,
                  fontWeight: 600,
                  fontSize: 15,
                  color: COLORS.bronzeText,
                  letterSpacing: 1,
                }}
              >
                {card.footerEn ?? ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// TYPOGRAPHY 6: STACKED EMPHASIS LIST (Benchmark-only — banned for channel videos)
// Promoted from 3nccz benchmark. Heavy ease-out slide-up reveal per beat.
// ============================================================================
/** @deprecated Legacy v1 / benchmark-only stacked list (BANNED for channel videos). Use PerWordBlurText / ConnectedBilingualBlock instead. */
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
// TYPOGRAPHY 7: KINETIC TRACK TEXT (Opt-in horizontal tracking RTL line)
// Promoted from 3nccz benchmark. Cumulative rightward shift with entrance blur.
// ============================================================================
export const KineticTrackText: React.FC<{
  words: Array<{ text: string; atFrame: number; shiftRightPx: number }>;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  centerY: number;
  baseCenterX?: number;
  driftStartFrame?: number;
  driftEndFrame?: number;
  driftPx?: number;
  textShadow?: string;
  blurFromPx?: number;
  skewXDeg?: number;
  bloomGlow?: boolean;
  glowColor?: string;
  zIndex?: number;
}> = ({
  words,
  fontFamily = FONT_AR,
  fontSize = 80,
  fontWeight = 600,
  color = COLORS.creamText,
  centerY,
  baseCenterX = 540,
  driftStartFrame = 0,
  driftEndFrame = 0,
  driftPx = 0,
  textShadow = "0 2px 5px rgba(0,0,0,0.22), 0 0 1px rgba(0,0,0,0.35)",
  blurFromPx,
  skewXDeg,
  bloomGlow = false,
  glowColor = "rgba(255,255,255,0.85)",
  zIndex,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fScale = fps / 60;
  const shiftFrames = Math.max(1, Math.round(16 * fScale));
  const revealFrames = Math.max(1, Math.round(9 * fScale));

  let targetShift = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (frame >= w.atFrame) {
      const p = interpolate(frame, [w.atFrame, w.atFrame + shiftFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: heavyEaseOut,
      });
      targetShift = lerp(
        i === 0 ? 0 : words[i - 1].shiftRightPx,
        w.shiftRightPx,
        p
      );
    }
  }

  const drift =
    driftPx !== 0 && driftEndFrame > driftStartFrame
      ? interpolate(frame, [driftStartFrame, driftEndFrame], [0, driftPx], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.35, 0.0, 0.85, 0.45),
        })
      : 0;

  const resolvedShadow = bloomGlow
    ? `0 0 22px ${glowColor}, 0 0 10px rgba(255,255,255,0.95), ${textShadow}`
    : textShadow;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: centerY - fontSize * 0.65,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        transform: `translateX(${(targetShift * 0.55 + drift).toFixed(1)}px)`,
        zIndex,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "baseline",
          gap: 20,
          marginLeft: (baseCenterX - 540) * 2,
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w, i) => {
          if (frame < w.atFrame) return null;
          const p = interpolate(frame, [w.atFrame, w.atFrame + revealFrames], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: heavyEaseOut,
          });
          const pPrev = interpolate(frame - 1, [w.atFrame, w.atFrame + revealFrames], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: heavyEaseOut,
          });
          const dx = lerp(-40, 0, p);
          const bx = Math.min(12, Math.abs(p - pPrev) * fScale * 80);
          const resolvedBlur =
            blurFromPx !== undefined
              ? lerp(blurFromPx, 0, p) > 0.3
                ? `blur(${lerp(blurFromPx, 0, p).toFixed(2)}px)`
                : undefined
              : bx >= 0.8
                ? `blur(${(bx * 0.5).toFixed(1)}px)`
                : undefined;
          const skewPart =
            skewXDeg !== undefined
              ? ` skewX(${lerp(skewXDeg, 0, p).toFixed(2)}deg)`
              : "";

          return (
            <span
              key={i}
              style={{
                fontFamily,
                fontWeight,
                fontSize,
                color,
                opacity: p,
                transform: `translateX(${dx.toFixed(1)}px)${skewPart}`,
                textShadow: resolvedShadow,
                filter: resolvedBlur,
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// TYPOGRAPHY 8: PER-WORD BLUR TEXT (Promoted from fares_ref_1_niqab benchmark)
// Per-word heavy ease-out blur-in + skew + optional radial bloom glow.
// ============================================================================
export interface PerWordSpec {
  text: string;
  atFrame: number;
  revealFrames?: number;
  /** Optional reveal duration in seconds (default 7/30s -> 7f @ 30fps, 14f @ 60fps). */
  revealSec?: number;
  blurFromPx?: number;
  skewXDeg?: number;
  slideXFromPx?: number;
  dropYFromPx?: number;
  glow?: boolean;
  fontSize?: number;
}

export const PerWordBlurText: React.FC<{
  words: PerWordSpec[];
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  glowColor?: string;
  glowBlur?: number;
  gap?: number;
  direction?: "rtl" | "ltr";
  style?: React.CSSProperties;
}> = ({
  words,
  fontSize = 88,
  fontWeight = 700,
  color = "#FFFFFF",
  glowColor = "rgba(255,255,255,0.85)",
  glowBlur = 22,
  gap = 20,
  direction = "rtl",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "nowrap",
        alignItems: "baseline",
        justifyContent: "center",
        direction,
        gap,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {words.map((w, idx) => {
        if (frame < w.atFrame) return null;
        const defaultRevealFrames = Math.max(1, Math.round((w.revealSec ?? 7 / 30) * fps));
        const dur = w.revealFrames ?? defaultRevealFrames;
        const p = interpolate(frame, [w.atFrame, w.atFrame + dur], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: heavyEaseOut,
        });
        const blurPx = lerp(w.blurFromPx ?? 14, 0, p);
        const skewDeg = lerp(w.skewXDeg ?? -8, 0, p);
        const dx = lerp(w.slideXFromPx ?? 0, 0, p);
        const dy = lerp(w.dropYFromPx ?? 0, 0, p);
        const shadow = w.glow
          ? `0 0 ${glowBlur}px ${glowColor}, 0 0 ${Math.round(glowBlur * 0.45)}px rgba(255,255,255,0.95), 0 4px 16px rgba(18,10,6,0.45)`
          : "0 4px 16px rgba(18,10,6,0.45)";

        return (
          <span
            key={idx}
            style={{
              fontFamily: FONT_AR,
              fontWeight,
              fontSize: w.fontSize ?? fontSize,
              color,
              opacity: Math.min(1, p * 1.15),
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) skewX(${skewDeg.toFixed(2)}deg)`,
              filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
              textShadow: shadow,
              display: "inline-block",
              lineHeight: 1.25,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
