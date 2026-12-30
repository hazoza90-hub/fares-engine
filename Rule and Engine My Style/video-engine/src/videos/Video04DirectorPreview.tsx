import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AmbientParallaxLayer,
  band,
  BehindHeroText,
  CameraPose,
  ConnectedBilingualBlock,
  FONT_AR,
  FONT_EN,
  lerp,
  LivingCamera3D,
  midSmooth,
  ParallaxOrb,
  prog,
  softOut,
} from "../engine";

// ============================================================================
// VIDEO 04 DIRECTOR-GRADE PROOF-OF-CONCEPT PREVIEW (0.00s -> 20.50s)
// «أبواب النعيم في الدنيا» — Beat-by-Beat Visual Directing Demo
//
// Specs:
//   - 1080×1920 @ 30fps, 615 frames = 20.50s
//   - Audio: public/audio/video04_clean.wav (0.00 -> 20.50s, 0.35s fade-out)
//   - ZERO extra SFX (video04_clean.wav already has baked-in whooshes!)
//   - Palette: Warm dark espresso #140F0D/#1D1511, cream #F4EEE4,
//              amber gold #D99B43, bronze #9A5B22, crimson #D23434, olive #5B6B4F
// ============================================================================

export const VIDEO04_PREVIEW_FPS = 30;
export const VIDEO04_PREVIEW_FRAMES = 615; // 20.50s @ 30fps

const PALETTE = {
  espressoBg:
    "radial-gradient(circle at 48% 42%, #2B1F18 0%, #1D1511 54%, #140F0D 100%)",
  espressoDeep: "#140F0D",
  espressoMid: "#1D1511",
  cream: "#F4EEE4",
  creamSoft: "rgba(244, 238, 228, 0.80)",
  gold: "#D99B43",
  goldLight: "#F5D8A8",
  goldGlow: "rgba(217, 155, 67, 0.55)",
  bronze: "#9A5B22",
  crimson: "#D23434",
  crimsonGlow: "rgba(210, 52, 52, 0.65)",
  olive: "#5B6B4F",
  emeraldGold: "#6F8B5E",
} as const;

const WORLD_ORBS: ParallaxOrb[] = [
  { x: 240, y: 460, r: 300, op: 0.08 },
  { x: 930, y: 1280, r: 350, op: 0.06 },
  { x: 2220, y: 520, r: 360, op: 0.1 },
  { x: 2740, y: 1280, r: 330, op: 0.08 },
  { x: 1400, y: 920, r: 280, op: 0.05 },
];

const easeOutCubic = Easing.bezier(0.22, 1, 0.36, 1);
const easeInOutQuart = Easing.bezier(0.76, 0, 0.24, 1);
const linear = (v: number) => v;

// ============================================================================
// C0-CONTINUOUS CAMERA CHOREOGRAPHY
// ============================================================================
function evalPreviewCamera(t: number): CameraPose {
  let x = 0;
  let y = 0;
  let scale = 1.0;

  const glide = (
    a: number,
    b: number,
    nx: number,
    ny: number,
    ns: number,
    ease: (v: number) => number = midSmooth
  ) => {
    const p = prog(t, a, b, ease);
    if (p > 0) {
      x = lerp(x, nx, p);
      y = lerp(y, ny, p);
      scale = lerp(scale, ns, p);
    }
  };

  const creep = (a: number, b: number, rate: number) => {
    const p = prog(t, a, b, linear);
    if (p > 0) {
      scale += p * (b - a) * rate;
    }
  };

  // Station 1 (0, 0): Illusion of "I'm Not Losing Anything"
  creep(0.0, 1.8, 0.015); // 1.000 -> 1.027
  creep(1.8, 3.55, 0.012); // 1.027 -> 1.048
  creep(3.55, 4.95, 0.005); // 1.048 -> 1.055
  glide(4.95, 5.65, 0, -6, 1.06, easeOutCubic); // Intimate focus on Comfort Gauge
  creep(5.65, 8.1, 0.002); // Tiny breathing hold ~1.065
  // Beat 1.5: Signature Pull-Back Truth Reveal! (1.06 -> 0.94)
  glide(8.1, 9.6, 0, 10, 0.94, easeInOutQuart);
  creep(9.6, 10.52, 0.014); // 0.940 -> 0.953

  // Station 2 (1950, 0): Smooth 3D Swoop + Unveiling of Qiyam Bliss
  glide(10.52, 11.15, 1950, 0, 1.0, midSmooth);
  creep(11.15, 14.95, 0.009); // 1.000 -> 1.034
  glide(14.95, 15.55, 1950, 0, 0.985, easeOutCubic); // Frame opens for Bliss Meter
  creep(15.55, 18.5, 0.01); // 0.985 -> 1.015
  // Beat 2.3: Heroic Push-In for Punchline! (safe scale so all 3 columns stay crisp)
  glide(18.55, 20.28, 1945, -14, 1.075, easeOutCubic);

  return { x, y, scale };
}

// ============================================================================
// ALIVE CHARACTER WRAPPER (subtle breathing scaleY 1.000<->1.012 + micro-sway)
// ============================================================================
const AliveCharacter: React.FC<{
  src: string;
  height: number;
  t: number;
  phase?: number;
  swayDeg?: number;
  opacity?: number;
  extraTransform?: string;
  glowColor?: string;
  style?: React.CSSProperties;
}> = ({
  src,
  height,
  t,
  phase = 0,
  swayDeg = 1.15,
  opacity = 1,
  extraTransform = "",
  glowColor,
  style,
}) => {
  if (opacity <= 0.005) return null;
  const breath = 1 + 0.006 * (1 - Math.cos(t * 2.35 + phase)); // 1.000 <-> 1.012
  const sway = Math.sin(t * 1.1 + phase) * swayDeg; // ±1.15°

  return (
    <div
      style={{
        position: "absolute",
        opacity,
        transformOrigin: "bottom center",
        transform: `${extraTransform} rotate(${sway.toFixed(2)}deg) scaleY(${breath.toFixed(4)})`,
        filter: glowColor
          ? `drop-shadow(0 0 34px ${glowColor}) drop-shadow(0 28px 40px rgba(0,0,0,0.68))`
          : "drop-shadow(0 28px 40px rgba(0,0,0,0.68))",
        pointerEvents: "none",
        ...style,
      }}
    >
      {/* Subtle grounded contact shadow beneath sandals */}
      <div
        style={{
          position: "absolute",
          left: "12%",
          right: "12%",
          bottom: -8,
          height: 22,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.52)",
          filter: "blur(10px)",
          zIndex: -1,
        }}
      />
      <Img src={staticFile(src)} style={{ height, width: "auto", display: "block" }} />
    </div>
  );
};

// ============================================================================
// BEAT 1.1–1.3: EDITORIAL DAILY WORSHIP CARD
// ============================================================================
const DailyWorshipCard: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  // Exit cleanly left at 4.92 -> 5.38s
  const exitP = prog(t, 4.92, 5.38, easeInOutQuart);
  if (exitP >= 0.999) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(0.08 * fps)),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.9 },
  });
  const enterOp = prog(t, 0.05, 0.35, softOut);
  const op = enterOp * (1 - exitP);

  const tx = (1 - enterSpring) * -140 - exitP * 280;
  const ry = (1 - enterSpring) * 16 - exitP * 14;

  // Row 1 (Fajr): activates at 1.80s
  const r1On = prog(t, 1.8, 2.28, easeOutCubic);
  const r1CheckDraw = prog(t, 1.9, 2.42, easeOutCubic); // strokeDashoffset 1 -> 0
  const r1IconSpring = spring({
    frame: Math.max(0, frame - Math.round(1.85 * fps)),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });
  const r1GlowDim = lerp(1, 0.72, prog(t, 3.6, 4.0, softOut));

  // Row 2 (Qiyam): locks & dims at 3.60s
  const r2Lock = prog(t, 3.6, 3.92, easeOutCubic);
  const r2XDraw1 = prog(t, 3.66, 3.84, easeOutCubic);
  const r2XDraw2 = prog(t, 3.8, 3.98, easeOutCubic);
  // Crisp 3-frame micro-shake on Row 2 at 3.66s
  const shakeDt = t - 3.66;
  const r2Shake =
    shakeDt >= 0 && shakeDt <= 0.14
      ? Math.sin(shakeDt * 95) * 8 * (1 - shakeDt / 0.14)
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        top: 675,
        width: 572,
        opacity: op,
        transform: `translateZ(36px) translateX(${tx.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`,
        transformStyle: "preserve-3d",
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 28,
          background:
            "linear-gradient(165deg, rgba(39, 28, 22, 0.90) 0%, rgba(20, 15, 13, 0.94) 100%)",
          border: `1.5px solid rgba(217, 155, 67, 0.34)`,
          boxShadow:
            "0 28px 60px rgba(0,0,0,0.68), inset 0 1px 0 rgba(245,216,168,0.22)",
          backdropFilter: "blur(18px)",
          padding: "30px 28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          overflow: "hidden",
        }}
      >
        {/* Subtle top gold hairline accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 34,
            right: 34,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${PALETTE.gold}, transparent)`,
            opacity: 0.72,
          }}
        />

        {/* Card Header */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(244,238,228,0.10)",
            paddingBottom: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "2.4px",
                color: PALETTE.gold,
                textTransform: "uppercase",
              }}
            >
              DAILY WORSHIP
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                color: "rgba(244,238,228,0.48)",
              }}
            >
              Habit Check
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              direction: "rtl",
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 34,
                color: PALETTE.cream,
                lineHeight: 1.1,
              }}
            >
              جدول يومه
            </span>
          </div>
        </div>

        {/* ROW 1: صلاة الفجر (Fajr) */}
        <div
          style={{
            position: "relative",
            borderRadius: 20,
            padding: "16px 18px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            background:
              r1On > 0.01
                ? `linear-gradient(135deg, rgba(111,139,94,${(0.32 * r1On).toFixed(3)}) 0%, rgba(217,155,67,${(0.18 * r1On).toFixed(3)}) 100%)`
                : "rgba(244,238,228,0.04)",
            border:
              r1On > 0.01
                ? `1.5px solid rgba(154, 189, 122, ${(0.25 + 0.6 * r1On * r1GlowDim).toFixed(3)})`
                : "1.5px solid rgba(244,238,228,0.12)",
            boxShadow:
              r1On > 0.01
                ? `0 0 ${(28 * r1On * r1GlowDim).toFixed(1)}px rgba(111,139,94,${(0.42 * r1On * r1GlowDim).toFixed(3)}), inset 0 1px 0 rgba(245,216,168,${(0.26 * r1On).toFixed(3)})`
                : "none",
          }}
        >
          {/* Left: Check Circle SVG */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r1On > 0.01
                  ? `linear-gradient(135deg, rgba(111,139,94,${(0.95 * r1On).toFixed(3)}), rgba(217,155,67,${(0.85 * r1On).toFixed(3)}))`
                  : "rgba(244,238,228,0.05)",
              border:
                r1On > 0.01
                  ? `2px solid rgba(245,216,168,${(0.85 * r1On).toFixed(3)})`
                  : "2px dashed rgba(244,238,228,0.28)",
              boxShadow:
                r1On > 0.01
                  ? `0 0 ${(20 * r1On * r1GlowDim).toFixed(1)}px rgba(217,155,67,0.5)`
                  : "none",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 30 30">
              <path
                d="M 6 15.5 L 12.2 21.5 L 24.5 8.5"
                fill="none"
                stroke="#FAF5EE"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="30"
                strokeDashoffset={((1 - r1CheckDraw) * 30).toFixed(2)}
                style={{ opacity: r1CheckDraw > 0.02 ? 1 : 0 }}
              />
            </svg>
          </div>

          {/* Middle: Arabic & English Label */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              direction: "rtl",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 34,
                color: r1On > 0.35 ? PALETTE.goldLight : PALETTE.cream,
                lineHeight: 1.15,
              }}
            >
              صلاة الفجر
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "1.2px",
                color: r1On > 0.35 ? "rgba(245,216,168,0.88)" : "rgba(244,238,228,0.50)",
                direction: "ltr",
              }}
            >
              {r1On > 0.4 ? "FAJR • IN MOSQUE ✓" : "FAJR PRAYER"}
            </span>
          </div>

          {/* Right: Dedicated Mosque Icon Pedestal (pops at 1.85s) */}
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r1On > 0.01
                  ? `rgba(217,155,67,${(0.14 * r1On).toFixed(3)})`
                  : "rgba(244,238,228,0.03)",
              border: "1px solid rgba(244,238,228,0.08)",
            }}
          >
            <Img
              src={staticFile("assets/icon_mosque_fajr.png")}
              style={{
                height: 70,
                width: "auto",
                opacity: lerp(0.28, 1.0, r1On),
                filter:
                  r1On > 0.01
                    ? `grayscale(${((1 - r1On) * 100).toFixed(0)}%) drop-shadow(0 0 12px rgba(217,155,67,${(0.45 * r1On).toFixed(2)}))`
                    : "grayscale(100%)",
                transform: `scale(${(0.76 + 0.32 * r1IconSpring).toFixed(3)}) rotate(${((1 - r1IconSpring) * -10 + r1On * Math.sin(t * 2.5) * 2.5).toFixed(2)}deg)`,
              }}
            />
          </div>
        </div>

        {/* ROW 2: قيام الليل (Qiyam al-Layl) */}
        <div
          style={{
            position: "relative",
            borderRadius: 20,
            padding: "16px 18px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            opacity: lerp(1, 0.56, r2Lock),
            transform: `translateX(${r2Shake.toFixed(1)}px)`,
            background:
              r2Lock > 0.01
                ? `rgba(82, 20, 20, ${(0.34 * r2Lock).toFixed(3)})`
                : "rgba(244,238,228,0.04)",
            border:
              r2Lock > 0.01
                ? `1.5px solid rgba(210, 52, 52, ${(0.25 + 0.65 * r2Lock).toFixed(3)})`
                : "1.5px solid rgba(244,238,228,0.12)",
            boxShadow:
              r2Lock > 0.01
                ? `0 0 ${(22 * r2Lock).toFixed(1)}px rgba(210,52,52,${(0.32 * r2Lock).toFixed(3)})`
                : "none",
          }}
        >
          {/* Left: X Badge SVG */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                r2Lock > 0.01
                  ? `rgba(210,52,52,${(0.92 * r2Lock).toFixed(3)})`
                  : "rgba(244,238,228,0.05)",
              border:
                r2Lock > 0.01
                  ? `2px solid rgba(255,190,190,${(0.65 * r2Lock).toFixed(3)})`
                  : "2px dashed rgba(244,238,228,0.28)",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 26 26">
              <line
                x1="6"
                y1="6"
                x2="20"
                y2="20"
                stroke="#FAF5EE"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeDasharray="20"
                strokeDashoffset={((1 - r2XDraw1) * 20).toFixed(2)}
                style={{ opacity: r2XDraw1 > 0.02 ? 1 : 0 }}
              />
              <line
                x1="20"
                y1="6"
                x2="6"
                y2="20"
                stroke="#FAF5EE"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeDasharray="20"
                strokeDashoffset={((1 - r2XDraw2) * 20).toFixed(2)}
                style={{ opacity: r2XDraw2 > 0.02 ? 1 : 0 }}
              />
            </svg>
          </div>

          {/* Middle: Label */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              direction: "rtl",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_AR,
                fontWeight: 700,
                fontSize: 34,
                color: PALETTE.cream,
                lineHeight: 1.15,
                textDecoration: r2Lock > 0.55 ? "line-through" : "none",
                textDecorationColor: "rgba(210,52,52,0.85)",
                textDecorationThickness: "3px",
              }}
            >
              قيام الليل
            </span>
            <span
              style={{
                fontFamily: FONT_EN,
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "1.2px",
                color: r2Lock > 0.4 ? "rgba(255,165,165,0.9)" : "rgba(244,238,228,0.50)",
                direction: "ltr",
              }}
            >
              {r2Lock > 0.4 ? "QIYAM • MISSED ✗" : "NIGHT PRAYER"}
            </span>
          </div>

          {/* Right: Night Prayer Mat Thumbnail (grays out at 3.60s) */}
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(244,238,228,0.03)",
              border: "1px solid rgba(244,238,228,0.08)",
            }}
          >
            <Img
              src={staticFile("assets/icon_prayer_mat_night.png")}
              style={{
                height: 60,
                width: "auto",
                opacity: lerp(0.68, 0.50, r2Lock),
                filter: `grayscale(${lerp(20, 100, r2Lock).toFixed(0)}%) brightness(${lerp(0.98, 0.82, r2Lock).toFixed(2)})`,
              }}
            />
          </div>
        </div>

        {/* Sleek Footer Status Dots */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 6,
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 6,
                borderRadius: 3,
                background:
                  r1On > 0.2 ? PALETTE.emeraldGold : "rgba(244,238,228,0.16)",
              }}
            />
            <div
              style={{
                width: 34,
                height: 6,
                borderRadius: 3,
                background:
                  r2Lock > 0.2 ? PALETTE.crimson : "rgba(244,238,228,0.16)",
              }}
            />
          </div>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: "1.4px",
              color:
                r2Lock > 0.4
                  ? "rgba(255,155,155,0.85)"
                  : r1On > 0.4
                    ? PALETTE.goldLight
                    : "rgba(244,238,228,0.42)",
            }}
          >
            {r2Lock > 0.4
              ? "1 / 2 KEPT"
              : r1On > 0.4
                ? "FAJR ACTIVE"
                : "STATUS"}
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// BEAT 1.4 & 1.5: MORPHING COMFORT GAUGE -> TOWERING VERTICAL BLISS SCALE
// Same physical bar element compresses from "100% Comfort" down to bottom 12%
// ("10% فقط!") as the massive 90% hidden bliss chamber unfolds upward!
// ============================================================================
const ComfortToBlissScale: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 4.95) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(5.04 * fps)),
    fps,
    config: { damping: 16, stiffness: 155, mass: 0.85 },
  });
  const enterOp = prog(t, 5.02, 5.34, softOut);

  // Beat 1.4: Fill rises 0% -> 100% smoothly (5.30 -> 7.10s)
  const comfortFill = prog(t, 5.3, 7.1, easeOutCubic);
  const comfortPct = Math.round(comfortFill * 100);

  // Beat 1.5: Truth Reveal Pull-Back Morph (8.10 -> 9.48s)
  const reveal = prog(t, 8.1, 9.48, easeInOutQuart);
  const revealPulse = 0.72 + 0.28 * Math.sin(Math.max(0, t - 8.7) * 5.2);
  const badgePop = spring({
    frame: Math.max(0, frame - Math.round(8.62 * fps)),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });
  const badgeOp = prog(t, 8.55, 8.95, softOut);

  // Physical container geometry (anchored at bottom y=1480 so it grows UPWARD!)
  const bottomY = lerp(1385, 1485, reveal);
  const chamberH = lerp(390, 910, reveal); // 390px -> TOWERING 910px!
  const chamberW = lerp(176, 206, reveal);
  const topY = bottomY - chamberH;

  // Center of left column (fits comfortably beside hero_neutral at x=630..1018)
  const centerX = lerp(330, 325, reveal);

  // Physical fill fraction: fills to 100% during Beat 1.4, compresses to 12% in Beat 1.5!
  const fillFraction = lerp(comfortFill, 0.12, reveal);
  const fillH = Math.max(0, chamberH * fillFraction);

  // Subtle dashed level markers inside the revealed 90% chamber
  const tickLevels = [0.2, 0.35, 0.5, 0.65, 0.8, 0.92];

  // Top label swaps smoothly from Comfort -> True Bliss Scale
  const comfortTitleOp = 1 - prog(t, 8.12, 8.52, softOut);
  const blissTitleOp = prog(t, 8.45, 8.92, softOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        opacity: enterOp,
        transform: `translateZ(var(--cam-card-z, 0px)) translateY(${((1 - enterSpring) * 44).toFixed(1)}px)`,
        zIndex: 21,
        pointerEvents: "none",
      }}
    >
      {/* TOP HEADER above chamber */}
      <div
        style={{
          position: "absolute",
          left: centerX - 230,
          width: 460,
          top: topY - 82,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 3,
        }}
      >
        {/* Beat 1.4 Header */}
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: comfortTitleOp,
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: "2.4px",
              color: "#A8C090",
            }}
          >
            COMFORT
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 34,
              color: PALETTE.cream,
              direction: "rtl",
            }}
          >
            مستوى الراحة
          </span>
        </div>

        {/* Beat 1.5 Crown Header */}
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: blissTitleOp,
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "2.4px",
              color: PALETTE.gold,
            }}
          >
            FULL BLISS SCALE
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 31,
              color: PALETTE.goldLight,
              direction: "rtl",
              textShadow: `0 0 22px ${PALETTE.goldGlow}`,
            }}
          >
            النعيم الكامل 100%
          </span>
        </div>
      </div>

      {/* THE MORPHING GLASS METER CHAMBER */}
      <div
        style={{
          position: "absolute",
          left: centerX - chamberW / 2,
          top: topY,
          width: chamberW,
          height: chamberH,
          borderRadius: 34,
          background:
            reveal > 0.1
              ? `linear-gradient(180deg, rgba(217,155,67,${(0.08 * reveal).toFixed(3)}) 0%, rgba(28,20,16,0.92) 48%, rgba(20,15,13,0.96) 100%)`
              : "rgba(26, 19, 15, 0.90)",
          border:
            reveal > 0.1
              ? `2px solid rgba(217,155,67,${lerp(0.36, 0.72, reveal).toFixed(3)})`
              : "2px solid rgba(140,163,116,0.42)",
          boxShadow:
            reveal > 0.1
              ? `0 28px 64px rgba(0,0,0,0.72), 0 0 ${(38 * reveal * revealPulse).toFixed(1)}px rgba(217,155,67,0.22), inset 0 1px 0 rgba(245,216,168,0.26)`
              : "0 24px 56px rgba(0,0,0,0.68), inset 0 1px 0 rgba(244,238,228,0.16)",
          overflow: "hidden",
        }}
      >
        {/* Subtle faint glass scale ticks during Comfort Gauge phase */}
        {[0.25, 0.5, 0.75].map((lvl, idx) => (
          <div
            key={`c-${idx}`}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${(lvl * 100).toFixed(1)}%`,
              borderTop: "1px solid rgba(255,248,230,0.22)",
              opacity: (1 - reveal) * 0.7,
              zIndex: 3,
              pointerEvents: "none",
            }}
          />
        ))}

        {/* Subtle dashed golden scale lines inside empty upper 90% chamber */}
        {tickLevels.map((lvl, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${(lvl * 100).toFixed(1)}%`,
              borderTop: "1.5px dashed rgba(217,155,67,0.34)",
              opacity: reveal * 0.85,
            }}
          >
            <span
              style={{
                position: "absolute",
                right: 0,
                top: -20,
                fontFamily: FONT_EN,
                fontWeight: 700,
                fontSize: 12,
                color: "rgba(245,216,168,0.48)",
                fontVariantNumeric: "tabular-nums",
                opacity: Math.abs(lvl - 0.5) < 0.05 || Math.abs(lvl - 0.65) < 0.05 ? 0 : 1,
              }}
            >
              {Math.round(lvl * 100)}%
            </span>
          </div>
        ))}

        {/* Rising subtle upward chevron arrows in empty dark-gold chamber */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 42,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: reveal * 0.48,
            transform: `translateY(${(-((t * 36) % 24)).toFixed(1)}px)`,
          }}
        >
          {[0, 1, 2].map((i) => (
            <svg key={i} width="32" height="18" viewBox="0 0 32 18">
              <path
                d="M 4 14 L 16 4 L 28 14"
                fill="none"
                stroke={PALETTE.goldLight}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.3 + i * 0.25}
              />
            </svg>
          ))}
        </div>

        {/* Diagonal subtle void hatching in upper hidden zone */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: fillH,
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(217,155,67,0.045) 0px, rgba(217,155,67,0.045) 8px, transparent 8px, transparent 22px)",
            opacity: reveal,
          }}
        />

        {/* LIQUID FILL (Calm sage-gold 100% -> compressed bottom 12%) */}
        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 8,
            height: Math.max(0, fillH - 12),
            borderRadius: 24,
            background:
              reveal > 0.4
                ? "linear-gradient(180deg, #D99B43 0%, #6F8B5E 45%, #5B6B4F 100%)"
                : "linear-gradient(180deg, #D99B43 0%, #8CA374 46%, #5B6B4F 100%)",
            boxShadow:
              "0 0 28px rgba(140,163,116,0.42), inset 0 2px 0 rgba(255,248,230,0.45)",
          }}
        >
          {/* Animated top surface specular shimmer */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 14,
              borderRadius: "24px 24px 0 0",
              background:
                "linear-gradient(180deg, rgba(255,248,225,0.52) 0%, rgba(255,248,225,0) 100%)",
            }}
          />
        </div>

        {/* Crimson-amber threshold divider line sitting atop compressed 10% sliver */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: fillH,
            borderTop: `2.5px dashed rgba(210, 52, 52, ${reveal.toFixed(3)})`,
            boxShadow:
              reveal > 0.2 ? "0 0 14px rgba(210,52,52,0.75)" : "none",
          }}
        />
      </div>

      {/* BEAT 1.4 READOUT BADGE (below meter): "100% — مستريح ✓" */}
      <div
        style={{
          position: "absolute",
          left: centerX - 180,
          width: 360,
          top: bottomY + 22,
          display: "flex",
          justifyContent: "center",
          opacity: 1 - prog(t, 8.2, 8.6, softOut),
        }}
      >
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            background:
              comfortPct >= 98
                ? "linear-gradient(135deg, rgba(111,139,94,0.92), rgba(154,128,62,0.88))"
                : "rgba(32, 24, 19, 0.90)",
            border:
              comfortPct >= 98
                ? "1.5px solid rgba(245,216,168,0.75)"
                : "1.5px solid rgba(140,163,116,0.45)",
            boxShadow:
              comfortPct >= 98
                ? "0 12px 30px rgba(0,0,0,0.55), 0 0 26px rgba(140,163,116,0.48)"
                : "0 10px 24px rgba(0,0,0,0.45)",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 28,
              color: "#FAF5EE",
              fontVariantNumeric: "tabular-nums",
              direction: "ltr",
            }}
          >
            {comfortPct}%
          </span>
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 26,
              color: "#FAF5EE",
            }}
          >
            {comfortPct >= 98 ? "مستريح ✓" : "يرتاح..."}
          </span>
        </div>
      </div>

      {/* BEAT 1.5 MORPHED BOTTOM CALLOUT: "10% فقط!" */}
      <div
        style={{
          position: "absolute",
          left: centerX + chamberW / 2 + 20,
          bottom: 1920 - bottomY + 18,
          opacity: prog(t, 8.65, 9.05, softOut),
          transform: `translateX(${((1 - prog(t, 8.65, 9.05, easeOutCubic)) * -18).toFixed(1)}px)`,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 24,
            height: 2,
            background: PALETTE.crimson,
          }}
        />
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 14,
            background: "rgba(210, 52, 52, 0.90)",
            border: "1.5px solid rgba(255,210,210,0.55)",
            boxShadow: `0 8px 24px rgba(0,0,0,0.55), 0 0 22px ${PALETTE.crimsonGlow}`,
            direction: "rtl",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 28,
              color: "#FAF5EE",
              whiteSpace: "nowrap",
            }}
          >
            10% فقط!
          </span>
        </div>
      </div>

      {/* BEAT 1.5 PULSING AMBER BADGE: "90% نعيم غايب!" inside the massive empty void */}
      <div
        style={{
          position: "absolute",
          left: centerX - 180,
          width: 360,
          top: topY + chamberH * 0.36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: badgeOp,
          transform: `scale(${(0.76 + 0.24 * badgePop + (revealPulse - 0.86) * 0.14).toFixed(3)})`,
        }}
      >
        <div
          style={{
            padding: "16px 24px",
            borderRadius: 22,
            background:
              "linear-gradient(150deg, rgba(44, 28, 16, 0.94) 0%, rgba(24, 16, 12, 0.96) 100%)",
            border: `2px solid ${PALETTE.gold}`,
            boxShadow: `0 18px 42px rgba(0,0,0,0.72), 0 0 ${(34 * revealPulse).toFixed(1)}px rgba(217,155,67,0.52)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontFamily: FONT_AR,
              fontWeight: 700,
              fontSize: 38,
              color: PALETTE.goldLight,
              direction: "rtl",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              textShadow: `0 0 22px ${PALETTE.goldGlow}`,
            }}
          >
            90% نعيم غايب!
          </span>
          <span
            style={{
              fontFamily: FONT_EN,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "1.8px",
              color: PALETTE.gold,
              whiteSpace: "nowrap",
            }}
          >
            THE BLISS HE DOESN&apos;T SEE
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 2: 12 DETERMINISTIC RISING GOLDEN LIGHT MOTES
// ============================================================================
const MOTES = [
  { x: 14, size: 8, speed: 78, delay: 0.0, op: 0.9, yOffset: 0.12 },
  { x: 26, size: 6, speed: 94, delay: 0.4, op: 0.72, yOffset: 0.45 },
  { x: 38, size: 10, speed: 62, delay: 0.8, op: 0.95, yOffset: 0.72 },
  { x: 48, size: 7, speed: 98, delay: 0.2, op: 0.78, yOffset: 0.28 },
  { x: 58, size: 11, speed: 68, delay: 1.1, op: 0.92, yOffset: 0.58 },
  { x: 70, size: 6, speed: 84, delay: 0.6, op: 0.68, yOffset: 0.84 },
  { x: 82, size: 9, speed: 70, delay: 1.3, op: 0.86, yOffset: 0.36 },
  { x: 20, size: 7, speed: 82, delay: 1.5, op: 0.76, yOffset: 0.65 },
  { x: 33, size: 5, speed: 104, delay: 0.9, op: 0.65, yOffset: 0.18 },
  { x: 53, size: 8, speed: 76, delay: 1.7, op: 0.84, yOffset: 0.9 },
  { x: 65, size: 7, speed: 88, delay: 0.3, op: 0.74, yOffset: 0.5 },
  { x: 76, size: 10, speed: 64, delay: 1.0, op: 0.92, yOffset: 0.06 },
];

const GoldenMotesField: React.FC<{
  t: number;
  width: number;
  height: number;
  intensity: number;
}> = ({ t, width, height, intensity }) => {
  if (intensity <= 0.01) return null;
  const elapsed = Math.max(0, t - 11.0);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: intensity,
      }}
    >
      {MOTES.map((m, i) => {
        const span = height + 80;
        const cyc = (m.yOffset * span + (elapsed + m.delay) * m.speed) % span;
        const y = height + 40 - cyc;
        const driftX = Math.sin(elapsed * 1.4 + i * 1.3) * 14;
        const lifeFade =
          Math.min(1, cyc / 90) * Math.min(1, (span - cyc) / 110);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${m.x}%`,
              top: y,
              width: m.size,
              height: m.size,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, #FFF8E6 0%, #F5D8A8 48%, rgba(217,155,67,0) 100%)",
              boxShadow: `0 0 ${m.size * 2.8}px rgba(245,216,168,0.92)`,
              transform: `translateX(${driftX.toFixed(1)}px)`,
              opacity: lifeFade * m.op,
            }}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// STATION 2, BEAT 2.1 -> 2.2: PARTING VEIL DOORS + RADIANT PRAYER MAT
// ============================================================================
const PartingVeilAndPrayerMat: React.FC<{ t: number }> = ({ t }) => {
  // Veil curtains part open smoothly at 11.00 -> 12.60s
  const partOpen = prog(t, 11.0, 12.6, easeInOutQuart);
  const beamGlow = prog(t, 11.05, 12.55, easeOutCubic);

  // Beat 2.2 transition (14.95 -> 15.55s): frame opens & prayer mat shifts gracefully
  // right-center so the towering Bliss Meter can rocket up on the far left!
  const meterShift = prog(t, 14.95, 15.62, easeInOutQuart);

  // Arch fades away cleanly as the meter enters (leaving pure radiant mat + motes!)
  const archFrameOp = 1 - prog(t, 14.95, 15.48, softOut);

  // Mat rise + gentle alive float
  const matRise = prog(t, 11.15, 12.55, easeOutCubic);
  const matFloatY = Math.sin(Math.max(0, t - 11.0) * 2.2) * 9;
  const matPulse = 0.85 + 0.15 * Math.sin(Math.max(0, t - 11.0) * 3.1);

  const portalLeft = lerp(96, 286, meterShift);
  const portalTop = lerp(695, 760, meterShift);
  const portalW = lerp(494, 345, meterShift);
  const portalH = lerp(740, 620, meterShift);

  return (
    <div
      style={{
        position: "absolute",
        left: portalLeft,
        top: portalTop,
        width: portalW,
        height: portalH,
        zIndex: 17,
      }}
    >
      {/* Pure Golden Aura behind prayer mat (visible even after arch opens up!) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "52%",
          width: lerp(640, 520, meterShift),
          height: lerp(640, 520, meterShift),
          borderRadius: "50%",
          transform: `translate(-50%, -50%) scale(${(0.92 + 0.1 * matPulse).toFixed(3)})`,
          background:
            "radial-gradient(circle, rgba(245,216,168,0.44) 0%, rgba(217,155,67,0.22) 38%, rgba(217,155,67,0) 72%)",
          opacity: beamGlow,
          pointerEvents: "none",
        }}
      />

      {/* Arch Doorway Housing */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "250px 250px 26px 26px",
          overflow: archFrameOp > 0.05 ? "hidden" : "visible",
          border:
            archFrameOp > 0.05
              ? `2px solid rgba(217,155,67,${(0.55 * archFrameOp).toFixed(3)})`
              : "none",
          boxShadow:
            archFrameOp > 0.05
              ? `0 26px 62px rgba(0,0,0,0.68), 0 0 ${(44 * beamGlow * archFrameOp).toFixed(1)}px rgba(217,155,67,0.30)`
              : "none",
          background:
            archFrameOp > 0.05
              ? `radial-gradient(circle at 50% 42%, rgba(245,202,118,${(0.36 * beamGlow * archFrameOp).toFixed(3)}) 0%, rgba(196,126,44,${(0.28 * beamGlow * archFrameOp).toFixed(3)}) 46%, rgba(44,28,16,${(0.86 * archFrameOp).toFixed(3)}) 88%, rgba(20,15,13,${(0.94 * archFrameOp).toFixed(3)}) 100%)`
              : "transparent",
        }}
      >
        {/* Volumetric vertical golden beam behind mat */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -20,
            bottom: 0,
            width: `${(lerp(4, 88, beamGlow)).toFixed(1)}%`,
            transform: "translateX(-50%)",
            background:
              "linear-gradient(180deg, rgba(255,246,216,0.38) 0%, rgba(217,155,67,0.22) 55%, rgba(217,155,67,0.03) 100%)",
            filter: "blur(18px)",
            opacity: lerp(1, 0.52, meterShift),
          }}
        />

        {/* Subtle golden floor pool */}
        <div
          style={{
            position: "absolute",
            left: "12%",
            right: "12%",
            bottom: 36,
            height: 60,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(245,216,168,0.42) 0%, rgba(217,155,67,0) 72%)",
            opacity: beamGlow,
          }}
        />

        {/* 12 Animated Rising Golden Light Motes */}
        <GoldenMotesField
          t={t}
          width={portalW}
          height={portalH}
          intensity={beamGlow}
        />

        {/* Floating Radiant Prayer Mat */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            transform: `translate(-50%, -50%) translateY(${((1 - matRise) * 65 + matFloatY).toFixed(1)}px) scale(${(lerp(0.82, 1.0, matRise) * lerp(1.0, 0.9, meterShift)).toFixed(3)})`,
            opacity: prog(t, 11.08, 11.7, softOut),
            filter: `drop-shadow(0 0 ${(28 * matPulse).toFixed(0)}px rgba(245,216,168,0.52)) drop-shadow(0 24px 36px rgba(0,0,0,0.62))`,
          }}
        >
          <Img
            src={staticFile("assets/icon_prayer_mat_night.png")}
            style={{ height: 315, width: "auto", display: "block" }}
          />
        </div>

        {/* PARTING VEIL / DOOR — LEFT PANEL */}
        {archFrameOp > 0.02 && partOpen < 0.995 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "50%",
              height: "100%",
              transform: `translateX(${(-partOpen * 96).toFixed(2)}%)`,
              background:
                "linear-gradient(90deg, rgba(16,12,10,0.97) 0%, rgba(30,22,18,0.94) 84%, rgba(56,38,24,0.92) 100%)",
              borderRight: `2px solid rgba(217,155,67,${(0.75 * (1 - partOpen * 0.4)).toFixed(3)})`,
              boxShadow: "inset -18px 0 36px rgba(0,0,0,0.55)",
              opacity: archFrameOp,
            }}
          >
            {/* Subtle vertical fluted curtain lines */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(245,216,168,0.04) 0px, rgba(245,216,168,0.04) 2px, transparent 2px, transparent 34px)",
              }}
            />
            {/* Minimal brass door handle pull */}
            <div
              style={{
                position: "absolute",
                right: 18,
                top: "52%",
                width: 6,
                height: 68,
                borderRadius: 4,
                background: `linear-gradient(180deg, ${PALETTE.goldLight}, ${PALETTE.bronze})`,
                boxShadow: "0 0 12px rgba(217,155,67,0.55)",
              }}
            />
          </div>
        )}

        {/* PARTING VEIL / DOOR — RIGHT PANEL */}
        {archFrameOp > 0.02 && partOpen < 0.995 && (
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: "50%",
              height: "100%",
              transform: `translateX(${(partOpen * 96).toFixed(2)}%)`,
              background:
                "linear-gradient(270deg, rgba(16,12,10,0.97) 0%, rgba(30,22,18,0.94) 84%, rgba(56,38,24,0.92) 100%)",
              borderLeft: `2px solid rgba(217,155,67,${(0.75 * (1 - partOpen * 0.4)).toFixed(3)})`,
              boxShadow: "inset 18px 0 36px rgba(0,0,0,0.55)",
              opacity: archFrameOp,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(245,216,168,0.04) 0px, rgba(245,216,168,0.04) 2px, transparent 2px, transparent 34px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 18,
                top: "52%",
                width: 6,
                height: 68,
                borderRadius: 4,
                background: `linear-gradient(180deg, ${PALETTE.goldLight}, ${PALETTE.bronze})`,
                boxShadow: "0 0 12px rgba(217,155,67,0.55)",
              }}
            />
          </div>
        )}

        {/* Initial crack of golden light leaking down center seam (10.75 -> 11.40s) */}
        {archFrameOp > 0.02 && t < 11.6 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              width: 10,
              transform: "translateX(-50%)",
              background:
                "linear-gradient(180deg, rgba(255,248,220,0) 0%, rgba(255,232,168,0.95) 50%, rgba(255,248,220,0) 100%)",
              filter: "blur(6px)",
              opacity: band(t, 10.75, 11.05, 11.2, 11.58),
            }}
          />
        )}
      </div>

      {/* Subtle Badge Label below arch in Beat 2.1 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: -56,
          display: "flex",
          justifyContent: "center",
          opacity: prog(t, 11.65, 12.15, softOut) * archFrameOp,
        }}
      >
        <div
          style={{
            padding: "8px 22px",
            borderRadius: 999,
            background: "rgba(28, 20, 15, 0.90)",
            border: `1.5px solid rgba(217,155,67,0.55)`,
            boxShadow: "0 10px 26px rgba(0,0,0,0.55)",
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: "2px",
            color: PALETTE.goldLight,
          }}
        >
          DOOR OF QIYAM • OPENED
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STATION 2, BEAT 2.2: EXPLODING BLISS METER (10% ---> 100% OVERFLOWING GOLD)
// ============================================================================
const ExplodingBlissMeter: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 14.95) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - Math.round(15.0 * fps)),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });
  const enterOp = prog(t, 14.98, 15.32, softOut);

  // Rockets from 10% -> 100% at 15.20 -> 17.70s!
  const rocket = prog(t, 15.2, 17.7, easeInOutQuart);
  const pct = Math.round(lerp(10, 100, rocket));
  const fillFrac = lerp(0.12, 1.0, rocket);

  // Expanding golden pulse rings at top crown when it surges past 92%!
  const ringElapsed = Math.max(0, t - 17.15);
  const ring1 = (ringElapsed % 1.35) / 1.35;
  const ringActive = prog(t, 17.05, 17.42, softOut);

  // Subtle inward shift during Beat 2.3 heroic push-in so meter + label NEVER clip!
  const finaleShift = prog(t, 18.55, 20.1, easeOutCubic);
  const meterLeft = lerp(104, 134, finaleShift);
  const meterTop = lerp(650, 668, finaleShift);
  const meterW = 148;
  const meterH = 800;

  return (
    <div
      style={{
        position: "absolute",
        left: meterLeft,
        top: meterTop,
        width: meterW,
        height: meterH,
        opacity: enterOp,
        transform: `translateZ(30px) translateX(${((1 - enterSpring) * -120).toFixed(1)}px) scale(${lerp(1, 0.94, finaleShift).toFixed(3)})`,
        transformOrigin: "center center",
        zIndex: 22,
        pointerEvents: "none",
      }}
    >
      {/* Expanding Golden Pulse Ring at Top Crown */}
      {ringActive > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: 90 + ring1 * 210,
              height: 90 + ring1 * 210,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              border: `3px solid rgba(245,216,168,${((1 - ring1) * 0.85 * ringActive).toFixed(3)})`,
              boxShadow: `0 0 28px rgba(217,155,67,${((1 - ring1) * 0.65 * ringActive).toFixed(3)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              width: 140,
              height: 140,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255,245,204,0.68) 0%, rgba(217,155,67,0.28) 42%, rgba(217,155,67,0) 74%)",
              opacity: ringActive,
            }}
          />
        </>
      )}

      {/* Top Percentage Counter Pill */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -66,
          transform: `translateX(-50%) scale(${(1 + ringActive * 0.08 * Math.sin(t * 7)).toFixed(3)})`,
          padding: "8px 18px",
          borderRadius: 999,
          background:
            pct >= 98
              ? "linear-gradient(135deg, #D99B43 0%, #9A5B22 100%)"
              : "rgba(30,22,16,0.92)",
          border: `1.5px solid ${pct >= 98 ? "#FFF2D2" : PALETTE.gold}`,
          boxShadow:
            pct >= 98
              ? "0 0 28px rgba(245,216,168,0.68), 0 10px 26px rgba(0,0,0,0.58)"
              : "0 10px 24px rgba(0,0,0,0.55)",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 700,
            fontSize: 28,
            color: "#FAF5EE",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {pct}%
        </span>
      </div>

      {/* Main Glass Tube */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 34,
          background: "rgba(22, 16, 13, 0.92)",
          border: `2px solid rgba(217,155,67,${lerp(0.45, 0.95, rocket).toFixed(3)})`,
          boxShadow: `0 26px 56px rgba(0,0,0,0.72), 0 0 ${(48 * rocket).toFixed(1)}px rgba(217,155,67,${(0.38 * rocket).toFixed(3)})`,
          overflow: "hidden",
        }}
      >
        {/* Tick marks */}
        {[0.25, 0.5, 0.75].map((lvl, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: `${lvl * 100}%`,
              borderTop: "1.5px dashed rgba(245,216,168,0.22)",
            }}
          />
        ))}

        {/* Molten Gold Liquid Surge */}
        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 8,
            height: Math.max(24, (meterH - 16) * fillFrac),
            borderRadius: 26,
            background:
              "linear-gradient(180deg, #FFF2C8 0%, #F5D8A8 18%, #D99B43 56%, #9A5B22 100%)",
            boxShadow:
              "0 0 36px rgba(245,216,168,0.62), inset 0 2px 0 rgba(255,255,255,0.65)",
          }}
        >
          {/* Bright rising crest */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 22,
              borderRadius: "26px 26px 0 0",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
            }}
          />
        </div>
      </div>

      {/* Bottom Label: "10% ⟶ 100%" */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -52,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: FONT_AR,
            fontWeight: 700,
            fontSize: 25,
            color: PALETTE.goldLight,
            direction: "rtl",
            textShadow: `0 0 18px ${PALETTE.goldGlow}`,
          }}
        >
          النعيم الحقيقي
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPOSITION: Video04DirectorPreview (20.50s / 615 frames @ 30fps)
// ============================================================================
export const Video04DirectorPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalPreviewCamera(t);
  const prevCam = evalPreviewCamera(prevT);

  // Beat 1.4 character swap (hero_thinking -> hero_neutral) + soft comfort halo
  const heroSwap = prog(t, 4.92, 5.42, easeOutCubic);
  const comfortHaloOp = band(t, 5.15, 5.8, 8.1, 8.7);
  const comfortHaloPulse = 0.92 + 0.08 * Math.sin(t * 2.8);

  // Station 2 golden rim glow intensification (peaks during Beat 2.3!)
  const s2RimGlow =
    prog(t, 11.0, 12.6, easeOutCubic) * 0.72 +
    prog(t, 18.55, 20.1, easeOutCubic) * 0.28;

  // Heroic finale warm vignette intensification (18.55 -> 20.50s)
  const finaleVignette = prog(t, 18.55, 20.0, easeOutCubic);

  // Smooth fade-out at 20.15s -> 20.50s
  const endFade = prog(t, 20.15, 20.5, softOut);

  return (
    <AbsoluteFill style={{ background: PALETTE.espressoBg, overflow: "hidden" }}>
      {/* MASTER AUDIO: plays 0.00 -> 20.50s with smooth 0.35s fade-out (NO extra SFX!) */}
      <Audio
        src={staticFile("audio/video04_clean.wav")}
        endAt={VIDEO04_PREVIEW_FRAMES}
        volume={(f) =>
          interpolate(f / fps, [20.15, 20.5], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Ambient Parallax Background Layer */}
      <AmbientParallaxLayer
        camX={cam.x}
        camY={cam.y}
        scale={cam.scale}
        worldWidth={3600}
        worldHeight={2400}
        orbs={WORLD_ORBS}
      />

      {/* True 3D Perspective Camera */}
      <LivingCamera3D
        pose={cam}
        prevPose={prevCam}
        canvasWidth={3600}
        canvasHeight={2400}
        perspective={950}
        orbitYawDeg={2.0}
        orbitPitchDeg={0.85}
        zIndex={5}
      >
        {/* ================================================================ */}
        {/* STATION 1 (0, 0): THE ILLUSION OF "I'M NOT LOSING ANYTHING"      */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
          }}
        >
          {/* Beat 1.1–1.3 Caption (0.00 -> 4.82s) */}
          <ConnectedBilingualBlock
            top={265}
            fadeOutAt={4.72}
            enSize={22}
            enTokens={[
              { text: "A Muslim who doesn't pray", at: 0.05 },
              { text: "Qiyam al-Layl —", at: 0.72, gold: true },
              { text: "yet prays Fajr at the mosque.", at: 1.98 },
            ]}
            arLines={[
              [
                { text: "في واحد", at: 0.0, size: 46 },
                { text: "ما بيصليش", at: 0.52, size: 46, neg: true },
                { text: "قيام ليل —", at: 0.8, size: 48, gold: true },
              ],
              [
                { text: "مسلم وبيصلي", at: 1.98, size: 46 },
                { text: "الفجر في المسجد.", at: 2.88, size: 48, gold: true },
              ],
            ]}
          />

          {/* Beat 1.4 Caption (5.00 -> 8.05s) */}
          <ConnectedBilingualBlock
            top={268}
            fadeOutAt={7.92}
            enSize={22}
            enTokens={[
              { text: "Feels like life is running smoothly —", at: 5.05 },
              { text: "and mentally at ease.", at: 7.05, gold: true },
            ]}
            arLines={[
              [
                { text: "وحاسس إن الدنيا", at: 5.15, size: 44 },
                { text: "ماشية معاه كويس", at: 6.1, size: 46, gold: true },
              ],
              [
                { text: "— ونفسياً", at: 7.08, size: 46 },
                { text: "مستريح.", at: 7.46, size: 50, gold: true },
              ],
            ]}
          />

          {/* Beat 1.5 Caption (8.15 -> 10.60s) */}
          <ConnectedBilingualBlock
            top={268}
            fadeOutAt={10.45}
            enSize={23}
            enTokens={[
              { text: "Assumes because life looks fine,", at: 8.2 },
              { text: "he isn't losing anything!", at: 9.35, gold: true },
            ]}
            arLines={[
              [
                { text: "بيظن إنه", at: 8.25, size: 50 },
                { text: "مش خسران!", at: 9.38, size: 54, neg: true },
              ],
            ]}
          />

          {/* Beat 1.1–1.3: Sleek Dark-Glass Daily Worship Card */}
          <DailyWorshipCard t={t} frame={frame} fps={fps} />

          {/* Beat 1.4–1.5: Morphing Comfort Gauge -> Towering Vertical Bliss Scale */}
          <ComfortToBlissScale t={t} frame={frame} fps={fps} />

          {/* Beat 1.4 Soft Translucent Comfort Halo around Hero Neutral */}
          {comfortHaloOp > 0.01 && (
            <div
              style={{
                position: "absolute",
                right: -5,
                bottom: 510,
                width: 530,
                height: 530,
                borderRadius: "50%",
                transform: `scale(${comfortHaloPulse.toFixed(3)})`,
                opacity: comfortHaloOp,
                background:
                  "radial-gradient(circle, rgba(140,163,116,0.22) 0%, rgba(217,155,67,0.12) 48%, rgba(217,155,67,0) 74%)",
                border: "1.5px solid rgba(168,192,144,0.26)",
                boxShadow: "0 0 60px rgba(140,163,116,0.18)",
                pointerEvents: "none",
                zIndex: 8,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 52,
                  borderRadius: "50%",
                  border: "1px dashed rgba(245,216,168,0.24)",
                }}
              />
            </div>
          )}

          {/* Hero Thinking (Beat 1.1–1.3, fades out cleanly at 4.92 -> 5.42s) */}
          <AliveCharacter
            src="assets/hero_thinking.png"
            height={920}
            t={t}
            opacity={1 - heroSwap}
            extraTransform={`translateX(${(heroSwap * 36).toFixed(1)}px)`}
            glowColor="rgba(217,155,67,0.18)"
            style={{
              right: 76,
              bottom: 205,
              zIndex: 13,
            }}
          />

          {/* Hero Neutral (Beat 1.4–1.5, calm content stance) */}
          <AliveCharacter
            src="assets/hero_neutral.png"
            height={850}
            t={t}
            phase={1.1}
            opacity={heroSwap}
            extraTransform={`translateX(${((1 - heroSwap) * 42).toFixed(1)}px)`}
            glowColor={
              comfortHaloOp > 0.1
                ? "rgba(168,192,144,0.28)"
                : "rgba(217,155,67,0.14)"
            }
            style={{
              right: 60,
              bottom: 215,
              zIndex: 13,
            }}
          />
        </div>

        {/* ================================================================ */}
        {/* STATION 2 (1950, 0): THE UNVEILING OF QIYAM BLISS!               */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 1950,
            top: 0,
            width: 1080,
            height: 1920,
          }}
        >
          {/* Giant Translucent BehindHeroText ("النعيم!") scaling up at Beat 2.2 */}
          <BehindHeroText
            text="النعيم!"
            at={15.1}
            fadeOutAt={20.28}
            top={645}
            size={235}
            color={PALETTE.goldLight}
            opacityMax={0.30}
          />

          {/* Warm golden rim spotlight behind Hero Explaining */}
          <div
            style={{
              position: "absolute",
              right: -20,
              bottom: 360,
              width: 620,
              height: 820,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(245,216,168,0.34) 0%, rgba(217,155,67,0.14) 44%, rgba(217,155,67,0) 74%)",
              opacity: s2RimGlow,
              pointerEvents: "none",
              zIndex: 7,
            }}
          />

          {/* Beat 2.1 Caption (11.00 -> 14.80s) */}
          <ConnectedBilingualBlock
            top={265}
            fadeOutAt={14.78}
            enSize={22}
            enTokens={[
              { text: "When the door of", at: 11.06 },
              { text: "Qiyam", at: 12.6, gold: true },
              { text: "opens — the prayer he kept away from...", at: 13.3 },
            ]}
            arLines={[
              [
                { text: "لما بيُفتح له في", at: 11.06, size: 46 },
                { text: "عبادة القيام", at: 12.44, size: 48, gold: true },
              ],
              [
                { text: "— اللي كان", at: 13.28, size: 46 },
                { text: "بعيد عنه...", at: 13.82, size: 48, gold: true },
              ],
            ]}
          />

          {/* Beat 2.2 Caption (15.05 -> 18.45s) */}
          <ConnectedBilingualBlock
            top={265}
            fadeOutAt={18.38}
            enSize={22}
            enTokens={[
              { text: "He says: What is this?!", at: 15.14 },
              { text: "How did I waste this bliss?", at: 16.9, gold: true },
            ]}
            arLines={[
              [
                { text: "بيقول:", at: 15.14, size: 46 },
                { text: "إيه ده!", at: 15.66, size: 54, gold: true },
              ],
              [
                { text: "أنا كنت مضيّع", at: 16.84, size: 44 },
                { text: "النعيم ده إزاي؟", at: 17.54, size: 46, gold: true },
              ],
            ]}
          />

          {/* Beat 2.3 Heroic Punchline (18.55 -> 20.50s) */}
          <ConnectedBilingualBlock
            top={272}
            enSize={23}
            enTokens={[
              { text: "Bliss of this world", at: 18.6, gold: true },
              { text: "before the Hereafter!", at: 19.35 },
            ]}
            arLines={[
              [
                { text: "نعيم الدنيا", at: 18.65, size: 56, gold: true },
              ],
              [
                { text: "قبل الآخرة!", at: 19.35, size: 54 },
              ],
            ]}
          />

          {/* Beat 2.1 -> 2.2: Parting Veil Doors + Rising Golden Motes + Floating Mat */}
          <PartingVeilAndPrayerMat t={t} />

          {/* Beat 2.2 -> 2.3: Exploding Bliss Meter (10% ---> 100%) on Far Left */}
          <ExplodingBlissMeter t={t} frame={frame} fps={fps} />

          {/* Hero Explaining bathed in warm golden rim light */}
          <AliveCharacter
            src="assets/hero_explaining.png"
            height={895}
            t={t}
            phase={2.2}
            swayDeg={1.2}
            glowColor={`rgba(245,216,168,${(0.20 + 0.28 * s2RimGlow).toFixed(3)})`}
            style={{
              right: 68,
              bottom: 205,
              zIndex: 14,
            }}
          />
        </div>
      </LivingCamera3D>

      {/* Subtle Warm Vignette (intensifies heroically in Beat 2.3!) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 48%, rgba(16,10,6,0.52) 100%)",
          pointerEvents: "none",
          zIndex: 60,
        }}
      />
      {finaleVignette > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(217,155,67,0) 44%, rgba(217,155,67,0.22) 86%, rgba(154,91,34,0.34) 100%)",
            opacity: finaleVignette,
            pointerEvents: "none",
            zIndex: 61,
          }}
        />
      )}

      {/* Smooth Preview End Fade (20.15s -> 20.50s) */}
      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            background: PALETTE.espressoDeep,
            opacity: endFade,
            zIndex: 99,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
