import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AxisWhipSwap,
  CameraImpulseBumps,
  CameraZoom,
  CharacterPoseSwap,
  CircularIrisWipe,
  COLORS,
  ConnectedBilingualBlock,
  CornerSpotlightBackdrop,
  CREAM_BG,
  ESPRESSO_BG,
  FadeToBlack,
  FONT_AR,
  FONT_EN,
  heavyEaseOut,
  HorizonStackReveal,
  lerp,
  MasterAudioTrack,
  midSmooth,
  OrganicSfxLayer,
  OverTheShoulderHero,
  PerWordBlurText,
  PixelMosaicWipe,
  PixelSlitPortalReveal,
  prog,
  QuranCard,
  RACK_FOCUS_BLUR_PX,
  RackFocusBackdrop,
  RadialZoomThroughCut,
  SELF_GLOW_BLUR_PX,
  SelfGlowWrapper,
  SilhouetteMatchCut,
  SLAM_DRAMATIC,
  softOut,
  SPRING_MID,
  ThoughtBubblePop,
  VerticalCollapseWipe,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  WHIP_SNAP_SEC,
  ZoomLanding,
} from "../engine";

// ============================================================================
// TIMELINE CONSTANTS (Single source of truth — 100% FPS-independent via sec!)
// Audio: public/audio/video04_clean.wav (74.700s, -14.07 LUFS)
// ============================================================================
export const VIDEO04_V2_DURATION_SEC = 75.5;
export const VIDEO04_V2_DURATION_FRAMES = Math.round(VIDEO04_V2_DURATION_SEC * VIDEO_FPS); // 4530 @ 60fps

// Precomputed ambient dust motes (deterministic, zero Math.random())
const GOLD_MOTES = Array.from({ length: 24 }, (_, i) => {
  const seed = (i * 137.5) % 100;
  return {
    xPct: ((i * 29 + 11) % 92) + 4,
    baseYPct: ((i * 41 + 7) % 88) + 6,
    size: 4 + (i % 5) * 3,
    speed: 0.045 + (i % 4) * 0.018,
    driftX: ((i % 2 === 0 ? 1 : -1) * (10 + (seed % 18))),
    op: 0.16 + (i % 4) * 0.08,
  };
});

const FloatingGoldMotes: React.FC<{
  opacity?: number;
  color?: string;
  count?: number;
  riseSpeed?: number;
}> = ({ opacity = 0.85, color = "#F5D8A8", count = 20, riseSpeed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (opacity <= 0.01) return null;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      {GOLD_MOTES.slice(0, count).map((m, i) => {
        const yRaw = (m.baseYPct - t * m.speed * 100 * riseSpeed) % 100;
        const yPct = yRaw < 0 ? yRaw + 100 : yRaw;
        const xOff = Math.sin(t * 0.9 + i * 1.4) * m.driftX;
        const pulse = 0.55 + 0.45 * Math.sin(t * 2.1 + i * 0.9);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(${m.xPct}% + ${xOff.toFixed(1)}px)`,
              top: `${yPct.toFixed(2)}%`,
              width: m.size,
              height: m.size,
              borderRadius: "50%",
              backgroundColor: color,
              opacity: m.op * pulse,
              boxShadow: `0 0 ${m.size * 3}px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

// Reusable sleek pill badge (no cluttered boxes around characters/scenes)
const StatusPill: React.FC<{
  label: string;
  subEn?: string;
  tone?: "gold" | "emerald" | "crimson" | "bronze" | "bronzeSolid" | "muted";
  style?: React.CSSProperties;
}> = ({ label, subEn, tone = "gold", style }) => {
  const palette = {
    gold: {
      bg: "rgba(38, 24, 14, 0.88)",
      border: COLORS.goldBorder,
      color: COLORS.gold,
      shadow: "0 0 28px rgba(245, 216, 168, 0.34), 0 12px 26px rgba(0,0,0,0.48)",
    },
    emerald: {
      bg: "rgba(22, 54, 36, 0.92)",
      border: "#4FB378",
      color: "#E8FFF0",
      shadow: "0 0 24px rgba(79, 179, 120, 0.32), 0 10px 22px rgba(0,0,0,0.42)",
    },
    crimson: {
      bg: "rgba(155, 24, 24, 0.94)",
      border: "#FF8484",
      color: "#FFF5F5",
      shadow: "0 0 32px rgba(210, 52, 52, 0.65), 0 12px 28px rgba(0,0,0,0.55)",
    },
    bronze: {
      bg: "rgba(244, 238, 228, 0.94)",
      border: COLORS.bronzeActive,
      color: COLORS.darkText,
      shadow: "0 10px 26px rgba(42, 25, 16, 0.16)",
    },
    bronzeSolid: {
      bg: COLORS.bronzeActive,
      border: COLORS.darkText,
      color: "#FAF5EE",
      shadow: "0 10px 26px rgba(42, 25, 16, 0.24)",
    },
    muted: {
      bg: "rgba(32, 20, 14, 0.72)",
      border: "rgba(210, 80, 80, 0.55)",
      color: "rgba(250, 232, 228, 0.78)",
      shadow: "0 8px 20px rgba(0,0,0,0.38)",
    },
  }[tone];

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        padding: "10px 26px 12px",
        borderRadius: 999,
        background: palette.bg,
        border: `2.5px solid ${palette.border}`,
        boxShadow: palette.shadow,
        direction: "rtl",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: FONT_AR,
          fontWeight: 700,
          fontSize: 34,
          color: palette.color,
          lineHeight: 1.15,
        }}
      >
        {label}
      </span>
      {subEn && (
        <span
          style={{
            fontFamily: FONT_EN,
            fontWeight: 600,
            fontSize: 15,
            color: palette.color,
            opacity: 0.78,
            letterSpacing: "1px",
            direction: "ltr",
          }}
        >
          {subEn}
        </span>
      )}
    </div>
  );
};

// Reusable soft warm radial aura behind hero / golden assets
const RadialAura: React.FC<{
  cx?: string | number;
  cy?: string | number;
  size?: number;
  color?: string;
  opacity?: number;
}> = ({
  cx = "50%",
  cy = "50%",
  size = 760,
  color = "rgba(245, 216, 168, 0.34)",
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: cx,
      top: cy,
      width: size,
      height: size,
      borderRadius: "50%",
      transform: "translate(-50%, -50%)",
      background: `radial-gradient(circle, ${color} 0%, rgba(245,216,168,0) 70%)`,
      opacity,
      pointerEvents: "none",
    }}
  />
);

// ============================================================================
// ACT I — 0.00s -> 10.70s (Dark Espresso, Bold Living Camera, Comfort -> 10% Sliver)
// ============================================================================
const ActI: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t > 11.4) return null;
  const f = (sec: number) => Math.round(sec * fps);

  // Subtle breathing on character
  const breatheY = Math.sin(t * 2.2) * 5;
  const breatheScale = 1 + Math.sin(t * 2.2) * 0.006;

  // Shot 1A (0.00 -> 4.90): Thinking / Neutral hero + Fajr thought bubble + Qiyam locked pill
  const show1A = t < 5.15;
  const op1A = 1 - prog(t, 4.78, 5.12, softOut);
  const heroPoseA: "A" | "B" = t >= 1.8 && t <= 3.55 ? "B" : "A";
  const heroFlipA = t >= 2.65 && t <= 3.72;
  const lockedPulse =
    t >= 3.55 ? 1 + Math.sin((t - 3.55) * 9) * 0.045 : 1;

  // Shot 1B (4.90 -> 8.20): Comfort meter fills 0% -> 100%
  const show1B = t >= 4.75 && t < 10.85;
  const in1B = prog(t, 4.78, 5.15, softOut);
  const comfortPct = Math.round(prog(t, 5.05, 7.62, Easing.out(Easing.cubic)) * 100);
  const meterRingDash = 2 * Math.PI * 245;
  const meterRingOffset = meterRingDash * (1 - comfortPct / 100);

  // Shot 1C (8.20 -> 10.70): RackFocus + 100% compresses into 10% sliver vs 90% missing bliss
  const show1C = t >= 8.15;
  const compressP = prog(t, 8.22, 9.25, Easing.bezier(0.22, 0.9, 0.25, 1.0));
  const missingP = prog(t, 8.48, 9.55, heavyEaseOut);
  const slamActive = t >= 9.76;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FloatingGoldMotes opacity={0.62} count={18} riseSpeed={0.8} />

      {/* SHOT 1A: 0.00 -> 4.90 */}
      {show1A && (
        <AbsoluteFill style={{ opacity: op1A }}>
          <CameraZoom
            originX="50%"
            originY="48%"
            breatheAmp={0.006}
            breathePeriod={160}
            keys={[
              { frame: f(0.0), scale: 1.0, x: 0, y: 0 },
              { frame: f(2.35), scale: 1.18, x: -16, y: -26, easing: Easing.inOut(Easing.quad) },
              { frame: f(4.95), scale: 1.32, x: 14, y: -42, easing: Easing.inOut(Easing.quad) },
            ]}
          >
            <RadialAura cx="50%" cy="62%" size={860} color="rgba(245,216,168,0.22)" />

            {/* Parent-locked hero + ThoughtBubblePop + Locked Qiyam pill */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateY(${breatheY.toFixed(1)}px) scale(${breatheScale.toFixed(4)})`,
                transformOrigin: "540px 1580px",
              }}
            >
              <CharacterPoseSwap
                poseASrc={staticFile("assets/hero_neutral.png")}
                poseBSrc={staticFile("assets/hero_thinking.png")}
                pose={heroPoseA}
                cx={540}
                cy={1240}
                heightPx={heroPoseA === "B" ? 860 : 815}
                flipX={heroFlipA}
                shadowMode="glow"
                bottomFeatherPct={10}
              />

              {/* Parent-locked Thought Bubble above hero's head showing Fajr Mosque */}
              <ThoughtBubblePop
                dot1Frame={f(0.55)}
                dot2Frame={f(0.75)}
                cloudFrame={f(0.95)}
                iconSrc={staticFile("assets/icon_mosque_fajr.png")}
                x={320}
                y={745}
                cloudWidth={270}
                cloudHeight={240}
              />
              {t >= 2.25 && (
                <div
                  style={{
                    position: "absolute",
                    left: 320,
                    top: 895,
                    transform: `translate(-50%, -50%) scale(${spring({
                      frame: Math.max(0, frame - f(2.25)),
                      fps,
                      config: SPRING_MID,
                    }).toFixed(3)})`,
                  }}
                >
                  <StatusPill label="الفجر ✓" tone="emerald" />
                </div>
              )}

              {/* Dimmed locked Qiyam pill on the right */}
              {t >= 0.45 && (
                <div
                  style={{
                    position: "absolute",
                    left: 770,
                    top: 865,
                    opacity: prog(t, 0.45, 0.85, softOut) * 0.92,
                    transform: `translate(-50%, -50%) scale(${lockedPulse.toFixed(3)})`,
                  }}
                >
                  <StatusPill label="قيام الليل ✗" subEn="LOCKED" tone="muted" />
                </div>
              )}
            </div>
          </CameraZoom>

          <ConnectedBilingualBlock
            top={145}
            fadeOutAt={4.68}
            enTokens={[
              { text: "Someone", at: 0.05 },
              { text: "doesn't", at: 0.35 },
              { text: "pray", at: 0.55 },
              { text: "Qiyam", at: 0.78, gold: true },
              { text: "—", at: 1.5 },
              { text: "yet", at: 1.85 },
              { text: "prays", at: 2.55 },
              { text: "Fajr", at: 2.88, gold: true },
              { text: "at", at: 3.16 },
              { text: "the", at: 3.24 },
              { text: "mosque", at: 3.3 },
            ]}
            arLines={[
              [
                { text: "في واحد ما بيصليش", at: 0.05, size: 48 },
                { text: "قيام ليل", at: 0.75, size: 54, gold: true },
              ],
              [
                { text: "مسلم وبيصلي", at: 1.98, size: 48 },
                { text: "الفجر في المسجد", at: 2.88, size: 54, gold: true },
              ],
            ]}
          />
        </AbsoluteFill>
      )}

      {/* SHOT 1B (4.90 -> 8.20) blurred smoothly behind SHOT 1C via RackFocusBackdrop */}
      {show1B && (
        <RackFocusBackdrop
          blurStartFrame={f(8.2)}
          blurEndFrame={f(8.95)}
          maxBlurPx={RACK_FOCUS_BLUR_PX}
        >
          <AbsoluteFill style={{ opacity: in1B }}>
            <CameraZoom
              originX="50%"
              originY="52%"
              breatheAmp={0.005}
              breathePeriod={140}
              keys={[
                { frame: f(4.85), scale: 1.06, x: 0, y: 12 },
                { frame: f(6.6), scale: 1.24, x: -24, y: -18, easing: Easing.inOut(Easing.quad) },
                { frame: f(8.25), scale: 1.32, x: 18, y: -32, easing: Easing.inOut(Easing.quad) },
                { frame: f(10.7), scale: 1.18, x: 0, y: 0, easing: Easing.out(Easing.quad) },
              ]}
            >
              <RadialAura cx="50%" cy="54%" size={880} color="rgba(79,179,120,0.22)" />

              {/* Comfort Ring around Hero */}
              <svg
                width={640}
                height={640}
                viewBox="0 0 640 640"
                style={{
                  position: "absolute",
                  left: 540 - 320,
                  top: 990 - 320,
                  transform: "rotate(-90deg)",
                  overflow: "visible",
                }}
              >
                <circle
                  cx={320}
                  cy={320}
                  r={245}
                  fill="none"
                  stroke="rgba(245,216,168,0.16)"
                  strokeWidth={22}
                />
                <circle
                  cx={320}
                  cy={320}
                  r={245}
                  fill="none"
                  stroke="url(#comfortGradV2)"
                  strokeWidth={22}
                  strokeLinecap="round"
                  strokeDasharray={meterRingDash}
                  strokeDashoffset={meterRingOffset}
                  style={{ filter: "drop-shadow(0 0 18px rgba(79,179,120,0.55))" }}
                />
                <defs>
                  <linearGradient id="comfortGradV2" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4FB378" />
                    <stop offset="100%" stopColor="#F5D8A8" />
                  </linearGradient>
                </defs>
              </svg>

              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{
                  position: "absolute",
                  left: 540,
                  top: 1015 + breatheY,
                  height: 675,
                  width: "auto",
                  transform: "translate(-50%, -50%)",
                  filter:
                    "drop-shadow(0 0 28px rgba(245,216,168,0.28)) drop-shadow(0 22px 34px rgba(0,0,0,0.58))",
                  WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)",
                }}
              />

              {/* Comfort percentage readout bar — crisp below ring with ZERO overlap */}
              <div
                style={{
                  position: "absolute",
                  left: 540,
                  top: 1475,
                  transform: "translate(-50%, -50%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 82,
                    color: COLORS.gold,
                    fontVariantNumeric: "tabular-nums",
                    textShadow: "0 0 28px rgba(245,216,168,0.5), 0 8px 20px rgba(0,0,0,0.65)",
                    lineHeight: 1,
                  }}
                >
                  {comfortPct}%
                </div>
                <StatusPill
                  label={comfortPct >= 95 ? "مستريح ✓" : "ماشية كويس..."}
                  tone={comfortPct >= 95 ? "emerald" : "gold"}
                />
              </div>
            </CameraZoom>

            <ConnectedBilingualBlock
              top={150}
              fadeOutAt={8.05}
              enTokens={[
                { text: "He", at: 4.95 },
                { text: "feels", at: 5.2 },
                { text: "life", at: 5.7 },
                { text: "is", at: 5.9 },
                { text: "going", at: 6.1 },
                { text: "well", at: 6.5 },
                { text: "&", at: 6.95 },
                { text: "feels", at: 7.1 },
                { text: "at", at: 7.3 },
                { text: "peace", at: 7.46, gold: true },
              ]}
              arLines={[
                [{ text: "وحاسس إن الدنيا ماشية معاه كويس", at: 4.95, size: 46 }],
                [
                  { text: "ونفسياً", at: 7.05, size: 54 },
                  { text: "مستريح ✓", at: 7.46, size: 58, gold: true },
                ],
              ]}
            />
          </AbsoluteFill>
        </RackFocusBackdrop>
      )}

      {/* SHOT 1C (8.20 -> 10.70): Bold pull-back compresses 100% into 10% sliver vs 90% missing bliss! */}
      {show1C && (
        <AbsoluteFill>
          <CameraImpulseBumps
            id="act1_slam"
            bumps={[
              {
                startFrame: f(9.78),
                peakFrame: f(9.88),
                endFrame: f(10.08),
                dxPx: -26,
                blurPeak: 14,
              },
              {
                startFrame: f(10.12),
                peakFrame: f(10.2),
                endFrame: f(10.36),
                dxPx: 26,
                blurPeak: 8,
              },
            ]}
          >
            {/* Dark warm translucent veil over bokeh backdrop to make gold scale pop */}
            <AbsoluteFill
              style={{
                background: "rgba(24, 13, 8, 0.42)",
                opacity: prog(t, 8.2, 8.7, softOut),
              }}
            />

            <CameraZoom
              originX="50%"
              originY="58%"
              breatheAmp={0.005}
              breathePeriod={120}
              keys={[
                { frame: f(8.2), scale: 1.18, x: 0, y: 20 },
                { frame: f(9.35), scale: 0.92, x: 0, y: 0, easing: Easing.out(Easing.cubic) },
                { frame: f(10.7), scale: 1.02, x: 0, y: -18, easing: Easing.inOut(Easing.quad) },
              ]}
            >
              {/* Towering 90% vs 10% Golden Scale */}
              <div
                style={{
                  position: "absolute",
                  left: 540 - 200,
                  top: 630,
                  width: 400,
                  height: 920,
                  display: "flex",
                  flexDirection: "column-reverse",
                  borderRadius: 34,
                  overflow: "hidden",
                  border: `3px solid ${COLORS.goldBorder}`,
                  boxShadow:
                    "0 0 60px rgba(245,216,168,0.28), 0 30px 70px rgba(0,0,0,0.68)",
                  background: "rgba(22, 13, 9, 0.85)",
                  transform: `scale(${lerp(1.14, 0.98, compressP).toFixed(4)})`,
                  opacity: prog(t, 8.2, 8.45, softOut),
                }}
              >
                {/* Bottom 10% compressed sliver (his old "100% comfort") */}
                <div
                  style={{
                    width: "100%",
                    height: `${lerp(920, 96, compressP).toFixed(1)}px`,
                    background: "linear-gradient(180deg, #4FB378 0%, #24633E 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: "0 -6px 24px rgba(0,0,0,0.35)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: compressP > 0.55 ? 36 : 58,
                      color: "#FFFFFF",
                      direction: "rtl",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {compressP > 0.45 ? "10% فقط!" : "100%"}
                  </span>
                </div>

                {/* Towering 90% Missing Bliss */}
                <div
                  style={{
                    flex: 1,
                    width: "100%",
                    background:
                      "linear-gradient(180deg, rgba(245,216,168,0.95) 0%, rgba(201,162,91,0.72) 55%, rgba(138,90,54,0.45) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 16,
                    opacity: missingP,
                    padding: "20px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 120,
                      color: COLORS.darkText,
                      lineHeight: 0.95,
                      textShadow: "0 4px 16px rgba(255,248,234,0.65)",
                    }}
                  >
                    90%
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 54,
                      color: COLORS.darkText,
                      direction: "rtl",
                      textAlign: "center",
                    }}
                  >
                    نعيم غايب!
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 22,
                      letterSpacing: "3px",
                      color: "#442B1D",
                    }}
                  >
                    UNSEEN BLISS
                  </span>
                </div>
              </div>
            </CameraZoom>

            {/* Top setup line */}
            <ConnectedBilingualBlock
              top={160}
              fadeOutAt={10.65}
              enTokens={[
                { text: "He", at: 8.22 },
                { text: "assumes", at: 8.44 },
                { text: "he's", at: 9.0 },
                { text: "losing", at: 9.45 },
                { text: "nothing!", at: 9.85, gold: true },
              ]}
              arLines={[
                [{ text: "هو بيظن بما إن الدنيا ماشية كده", at: 8.22, size: 46 }],
              ]}
            />

            {/* DRAMATIC SLAM: مش خسران! */}
            {slamActive && (
              <ZoomLanding
                id="not_losing_slam"
                startFrame={f(9.78)}
                endFrame={f(10.08)}
                scaleFrom={SLAM_DRAMATIC}
                scaleTo={1.0}
                originX="50%"
                originY="22%"
                blurStrength={24}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 390,
                    transform: "translate(-50%, -50%)",
                    zIndex: 35,
                  }}
                >
                  <StatusPill
                    label="إنه مش خسران!"
                    subEn="OR SO HE THINKS"
                    tone="crimson"
                    style={{ padding: "16px 46px 20px", borderWidth: 4 }}
                  />
                </div>
              </ZoomLanding>
            )}
          </CameraImpulseBumps>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// ACT II — 10.70s -> 20.65s (PixelSlitPortalReveal -> Radiant Qiyam Awakening)
// ============================================================================
const ActII: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 10.65 || t > 21.35) return null;
  const f = (sec: number) => Math.round(sec * fps);

  const blissPct = Math.round(
    lerp(10, 100, prog(t, 15.95, 18.2, Easing.out(Easing.cubic)))
  );
  const auraPulse = 1 + Math.sin(t * 2.6) * 0.08;
  const swayX = Math.sin(t * 1.1) * 5;
  const showBlissMeter = t >= 15.8;

  return (
    <PixelSlitPortalReveal
      startFrame={f(10.7)}
      endFrame={f(11.62)}
      finalWidthPx={VIDEO_WIDTH}
      finalHeightPx={VIDEO_HEIGHT}
      centerX={VIDEO_WIDTH / 2}
      centerY={VIDEO_HEIGHT / 2}
      glowColor="rgba(245, 216, 168, 0.96)"
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, #5A3B21 0%, #2C1B12 52%, #180E08 100%)",
          overflow: "hidden",
        }}
      >
        {/* Radiant golden arch glow behind praying hero */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "56%",
            width: 820,
            height: 1120,
            borderRadius: "420px 420px 60px 60px",
            transform: `translate(-50%, -50%) scale(${auraPulse.toFixed(3)})`,
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(255,232,175,0.44) 0%, rgba(245,216,168,0.18) 46%, rgba(245,216,168,0) 76%)",
            pointerEvents: "none",
          }}
        />
        <FloatingGoldMotes opacity={0.95} count={24} riseSpeed={1.35} />

        <CameraZoom
          originX="50%"
          originY="52%"
          breatheAmp={0.005}
          breathePeriod={150}
          keys={[
            { frame: f(10.7), scale: 1.0, x: 0, y: 20 },
            { frame: f(15.8), scale: 1.38, x: 0, y: -35, easing: Easing.inOut(Easing.quad) },
            { frame: f(18.5), scale: 1.18, x: 18, y: -15, easing: Easing.inOut(Easing.quad) },
            { frame: f(20.7), scale: 1.28, x: 0, y: -38, easing: Easing.inOut(Easing.quad) },
          ]}
        >
          {/* Radiant Praying Figure */}
          <div
            style={{
              position: "absolute",
              left: 540 + swayX,
              top: 1180,
              transform: "translate(-50%, -50%)",
            }}
          >
            <SelfGlowWrapper selfGlowBlurPx={46} glowOpacity={0.78}>
              <Img
                src={staticFile("assets/scene_qiyam_praying_night.png")}
                style={{
                  height: 980,
                  width: "auto",
                  display: "block",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, #000 0%, #000 92%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to bottom, #000 0%, #000 92%, transparent 100%)",
                }}
              />
            </SelfGlowWrapper>
          </div>
        </CameraZoom>

        {/* First Half Text (10.80 -> 15.65) */}
        <ConnectedBilingualBlock
          top={155}
          fadeOutAt={15.65}
          enTokens={[
            { text: "When", at: 11.06 },
            { text: "the", at: 11.35 },
            { text: "door", at: 11.55 },
            { text: "of", at: 11.8 },
            { text: "Qiyam", at: 12.6, gold: true },
            { text: "opens", at: 12.1 },
            { text: "for", at: 12.9 },
            { text: "him", at: 13.1 },
          ]}
          arLines={[
            [
              { text: "لما بيُفتح له في", at: 11.06, size: 48 },
              { text: "عبادة القيام", at: 12.44, size: 58, gold: true },
            ],
            [{ text: "اللي كان بعيد عنها!", at: 13.28, size: 46 }],
          ]}
        />

        {/* Second Half Awakening (15.85 -> 20.65): Golden Bliss Meter rockets 10% -> 100% */}
        {showBlissMeter && (
          <div
            style={{
              position: "absolute",
              left: 110,
              right: 110,
              bottom: 195,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              opacity: prog(t, 15.82, 16.18, softOut),
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                direction: "rtl",
              }}
            >
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 38,
                  color: COLORS.gold,
                  textShadow: "0 4px 16px rgba(0,0,0,0.65)",
                }}
              >
                مقياس النعيم
              </span>
              <span
                style={{
                  fontFamily: FONT_EN,
                  fontWeight: 700,
                  fontSize: 52,
                  color: COLORS.gold,
                  fontVariantNumeric: "tabular-nums",
                  textShadow: `0 0 28px ${COLORS.goldGlow}`,
                }}
              >
                {blissPct}%
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 30,
                borderRadius: 999,
                background: "rgba(255, 245, 224, 0.14)",
                border: `2px solid ${COLORS.goldBorder}`,
                overflow: "hidden",
                boxShadow: "0 0 36px rgba(245,216,168,0.28)",
              }}
            >
              <div
                style={{
                  width: `${blissPct}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #C9A25B 0%, #F5D8A8 55%, #FFF8EA 100%)",
                  boxShadow: "0 0 30px rgba(245,216,168,0.92)",
                }}
              />
            </div>
          </div>
        )}

        {/* PerWordBlurText exclamation (15.85 -> 18.75) */}
        {t >= 15.6 && t < 18.85 && (
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: 160,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              opacity: 1 - prog(t, 18.55, 18.82, softOut),
            }}
          >
            <PerWordBlurText
              fontSize={82}
              color={COLORS.gold}
              glowColor="rgba(245,216,168,0.88)"
              words={[
                { text: "إيه", atFrame: f(15.62), glow: true },
                { text: "ده!", atFrame: f(15.84), glow: true },
              ]}
            />
            <PerWordBlurText
              fontSize={52}
              color={COLORS.creamText}
              glowColor="rgba(245,216,168,0.65)"
              words={[
                { text: "أنا", atFrame: f(16.76) },
                { text: "كنت", atFrame: f(17.0) },
                { text: "مضيّع", atFrame: f(17.28), glow: true },
                { text: "النعيم", atFrame: f(17.54), glow: true },
                { text: "ده", atFrame: f(17.88) },
                { text: "إزاي؟", atFrame: f(18.02), glow: true },
              ]}
            />
          </div>
        )}

        {/* Golden closing banner (18.85 -> 20.65) */}
        {t >= 18.8 && (
          <ConnectedBilingualBlock
            top={175}
            enTokens={[
              { text: "Paradise", at: 18.95, gold: true },
              { text: "of", at: 19.25 },
              { text: "this", at: 19.35 },
              { text: "world", at: 19.45 },
              { text: "before", at: 19.65 },
              { text: "the", at: 19.75 },
              { text: "Hereafter!", at: 19.85, gold: true },
            ]}
            arLines={[
              [
                { text: "نعيم الدنيا", at: 18.95, size: 64, gold: true },
                { text: "قبل الآخرة!", at: 19.58, size: 64, gold: true },
              ],
            ]}
          />
        )}
      </AbsoluteFill>
    </PixelSlitPortalReveal>
  );
};

// ============================================================================
// ACT III — 20.65s -> 30.70s (CircularIrisWipe -> Warm Cream + QuranCard)
// ============================================================================
const ActIII: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 20.62 || t > 30.72) return null;
  const f = (sec: number) => Math.round(sec * fps);

  const breatheY = Math.sin(t * 1.9) * 4.5;
  const ripple1 = ((t - 20.65) * 0.48) % 1;
  const ripple2 = ((t - 20.65 + 1.0) * 0.48) % 1;
  const ripple3 = ((t - 20.65 + 2.0) * 0.48) % 1;

  const isQuran = t >= 28.0;

  const body = (
    <AbsoluteFill style={{ background: CREAM_BG, overflow: "hidden" }}>
      {/* Soft warm concentric bronze ripples */}
      {[ripple1, ripple2, ripple3].map((r, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: "50%",
            top: isQuran ? "50%" : "53%",
            width: 300 + r * 860,
            height: 300 + r * 860,
            borderRadius: "50%",
            border: "2.5px solid rgba(154, 91, 34, 0.32)",
            transform: "translate(-50%, -50%)",
            opacity: (1 - r) * 0.55,
            pointerEvents: "none",
          }}
        />
      ))}

      {!isQuran ? (
        <AbsoluteFill>
          <CameraZoom
            originX="50%"
            originY="54%"
            breatheAmp={0.005}
            breathePeriod={165}
            keys={[
              { frame: f(20.65), scale: 1.0, x: 0, y: 12 },
              { frame: f(24.5), scale: 1.18, x: 0, y: -22, easing: Easing.inOut(Easing.quad) },
              { frame: f(28.0), scale: 1.28, x: -16, y: -36, easing: Easing.inOut(Easing.quad) },
            ]}
          >
            <Img
              src={staticFile("assets/hero_hand_on_heart.png")}
              style={{
                position: "absolute",
                left: 540,
                top: 1215 + breatheY,
                height: 865,
                width: "auto",
                transform: "translate(-50%, -50%)",
                filter: "drop-shadow(7px 14px 26px rgba(42,25,16,0.22))",
              }}
            />

            {/* Dialogue Pills synced to audio */}
            {t >= 25.15 && (
              <div
                style={{
                  position: "absolute",
                  left: 785,
                  top: 780,
                  transform: `translate(-50%, -50%) scale(${spring({
                    frame: Math.max(0, frame - f(25.15)),
                    fps,
                    config: SPRING_MID,
                  }).toFixed(3)})`,
                }}
              >
                <StatusPill
                  label="«أَرَاكَ طَيِّبَ النَّفْسِ»"
                  subEn="I SEE YOU SERENE"
                  tone="bronze"
                  style={{ padding: "12px 26px 14px" }}
                />
              </div>
            )}

            {t >= 26.85 && (
              <div
                style={{
                  position: "absolute",
                  left: 265,
                  top: 865,
                  transform: `translate(-50%, -50%) scale(${spring({
                    frame: Math.max(0, frame - f(26.85)),
                    fps,
                    config: SPRING_MID,
                  }).toFixed(3)})`,
                }}
              >
                <StatusPill
                  label="«نَعَمْ»"
                  subEn="YES"
                  tone="bronzeSolid"
                  style={{ padding: "12px 30px 14px" }}
                />
              </div>
            )}
          </CameraZoom>

          {t < 22.02 && (
            <ConnectedBilingualBlock
              top={160}
              darkBg={false}
              fadeOutAt={21.84}
              enTokens={[
                { text: "There", at: 20.75 },
                { text: "is", at: 20.95 },
                { text: "a", at: 21.05 },
                { text: "blessing", at: 21.15 },
                { text: "called", at: 21.3 },
                { text: "serenity", at: 21.52, gold: true },
                { text: "of", at: 21.7 },
                { text: "the", at: 21.8 },
                { text: "soul", at: 21.9, gold: true },
              ]}
              arLines={[
                [{ text: "يا جماعة في حاجة اسمها", at: 20.72, size: 46 }],
                [{ text: "طِيبُ النَّفْسِ", at: 21.48, size: 66, gold: true }],
              ]}
            />
          )}

          {t >= 22.0 && (
            <ConnectedBilingualBlock
              top={160}
              darkBg={false}
              fadeOutAt={27.9}
              enTokens={[
                { text: "The", at: 22.0 },
                { text: "Prophet", at: 22.25, gold: true },
                { text: "awoke", at: 22.1 },
                { text: "serene", at: 23.45, gold: true },
                { text: "after", at: 24.75 },
                { text: "Qiyam", at: 25.0, gold: true },
              ]}
              arLines={[
                [
                  { text: "استيقظ النبي صلى الله عليه وسلم", at: 22.0, size: 44, gold: true },
                  { text: "عليه أثر بشر", at: 23.25, size: 44 },
                ],
                [{ text: "فقال له الصحابي في قيام الليل:", at: 24.15, size: 40 }],
              ]}
            />
          )}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: CREAM_BG, overflow: "hidden" }}>
          <CameraZoom
            originX="50%"
            originY="50%"
            breatheAmp={0.01}
            breathePeriod={95}
            keys={[
              { frame: f(28.0), scale: 1.0, x: 0, y: 18 },
              { frame: f(30.72), scale: 1.24, x: 0, y: -22, easing: Easing.linear },
            ]}
          >
            <QuranCard
              surahLabel="حَدِيثٌ شَرِيفٌ"
              startSec={28.0}
              endSec={30.72}
              fontSize={74}
              translationEn="Indeed, serenity of the soul is among the blessings."
              words={[
                { text: "«إِنَّ", startSec: 28.3, endSec: 28.56 },
                { text: "طِيبَ", startSec: 28.56, endSec: 28.76 },
                { text: "النَّفْسِ", startSec: 28.76, endSec: 29.26 },
                { text: "مِنَ", startSec: 29.26, endSec: 29.38 },
                { text: "النَّعِيمِ»", startSec: 29.38, endSec: 29.95 },
              ]}
            />
          </CameraZoom>
          {/* Subtle living bronze ripples + floating motes ABOVE cream card so Law 7 stays silky alive! */}
          {[ripple1, ripple2, ripple3].map((r, i) => (
            <div
              key={`q_${i}`}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 240 + r * 920,
                height: 240 + r * 920,
                borderRadius: "50%",
                border: "3px solid rgba(154, 91, 34, 0.24)",
                transform: "translate(-50%, -50%)",
                opacity: (1 - r) * 0.55,
                pointerEvents: "none",
                zIndex: 18,
              }}
            />
          ))}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 19 }}>
            <FloatingGoldMotes opacity={0.65} color="#9A5B22" count={18} riseSpeed={1.65} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );

  // Open with CircularIrisWipe, exit cleanly via VerticalCollapseWipe (midline)
  if (t >= 30.1) {
    return (
      <VerticalCollapseWipe
        startFrame={f(30.1)}
        endFrame={f(30.65)}
        fullWidth={VIDEO_WIDTH}
        fullHeight={VIDEO_HEIGHT}
        centerX={VIDEO_WIDTH / 2}
        centerY={VIDEO_HEIGHT / 2}
        preset="midline"
      >
        {body}
      </VerticalCollapseWipe>
    );
  }

  return (
    <CircularIrisWipe
      startSec={20.65}
      durationSec={0.58}
      mode="open"
      background={CREAM_BG}
      zIndex={25}
    >
      {body}
    </CircularIrisWipe>
  );
};

// ============================================================================
// ACT IV — 30.70s -> 55.70s (The Employee -> CEO Transformation!)
// ============================================================================
const ActIV: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 30.65 || t > 56.3) return null;
  const f = (sec: number) => Math.round(sec * fps);

  // Shot 4A (30.70 -> 34.50): OTS Hero gazing at Unseen Realm wave
  const show4A = t < 34.72;
  // Shot 4B (34.50 -> 40.65): Happy employee + modern desk + 8am->5pm->Lunch tracker
  const show4B = t >= 34.48 && t < 40.95;
  // Shot 4C (40.65 -> 48.80): Whip swap mentor enters right, shocked employee left, company rises!
  const show4C = t >= 40.62 && t < 55.9;
  // Shot 4D (48.80 -> 55.70): SilhouetteMatchCut -> CEO Owner + 3-step track + 0.72x pull-back glance!
  const is4D = t >= 48.8;

  const wavePath = Array.from({ length: 28 }, (_, i) => {
    const x = 360 + i * 26;
    const y = 1040 + Math.sin(t * 2.8 + i * 0.45) * 62 + Math.cos(t * 1.7 + i * 0.28) * 28;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const wavePath2 = Array.from({ length: 28 }, (_, i) => {
    const x = 360 + i * 26;
    const y = 1120 + Math.sin(t * 2.1 + i * 0.38 + 1.4) * 48;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const routineStep = t >= 38.68 ? 3 : t >= 37.25 ? 2 : t >= 36.2 ? 1 : 0;
  const shocked = t >= 42.88;
  const companyRiseP = prog(t, 43.55, 44.85, heavyEaseOut);
  const deskShrinkP = prog(t, 43.55, 44.75, midSmooth);
  const ceoPullBackP = prog(t, 52.82, 54.0, Easing.inOut(Easing.cubic));
  const ceoFlipBack = t >= 53.15;
  const bob = Math.sin(t * 2.3) * 5;

  // Source node for 4C -> 4D SilhouetteMatchCut
  const shot4CContent = (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CameraImpulseBumps
        id="act4_possible"
        bumps={[
          {
            startFrame: f(47.96),
            peakFrame: f(48.06),
            endFrame: f(48.24),
            dxPx: -22,
            blurPeak: 12,
          },
          {
            startFrame: f(48.26),
            peakFrame: f(48.34),
            endFrame: f(48.48),
            dxPx: 22,
            blurPeak: 7,
          },
        ]}
      >
        <CameraZoom
          originX="50%"
          originY="52%"
          breatheAmp={0.005}
          breathePeriod={145}
          keys={[
            { frame: f(40.65), scale: 1.0, x: 0, y: 0 },
            { frame: f(44.5), scale: 1.16, x: 0, y: -22, easing: Easing.inOut(Easing.quad) },
            { frame: f(48.8), scale: 1.26, x: -16, y: -34, easing: Easing.inOut(Easing.quad) },
          ]}
        >
          {/* HorizonStackReveal rises the huge Company Building behind them on "صاحب الشركة!" */}
          <HorizonStackReveal
            flagWidthPx={VIDEO_WIDTH}
            flagHeightPx={260}
            flagTopPx={1495}
            flagCenterXPx={540}
            backgroundTopPx={lerp(1320, 560, companyRiseP)}
            backgroundWidthPx={620}
            backgroundHeightPx={960}
            backgroundOpacity={companyRiseP}
            midgroundOpacity={0}
            backgroundLayer={
              <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center" }}>
                <SelfGlowWrapper selfGlowBlurPx={42} glowOpacity={0.62}>
                  <Img
                    src={staticFile("assets/icon_company_building.png")}
                    style={{
                      height: 820,
                      width: "auto",
                      opacity: 0.78,
                      display: "block",
                    }}
                  />
                </SelfGlowWrapper>
              </div>
            }
            midgroundLayer={null}
            foregroundLayer={
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: "linear-gradient(180deg, rgba(26,15,10,0.0) 0%, #1B100A 28%, #150C08 100%)",
                }}
              />
            }
          />

          {/* Desk shrinks into bottom-left as company rises */}
          <Img
            src={staticFile("assets/icon_modern_desk.png")}
            style={{
              position: "absolute",
              left: lerp(340, 145, deskShrinkP),
              top: lerp(1375, 1475, deskShrinkP),
              height: lerp(340, 175, deskShrinkP),
              width: "auto",
              transform: "translate(-50%, -50%)",
              opacity: lerp(0.95, 0.45, deskShrinkP),
              filter: `grayscale(${(deskShrinkP * 0.65).toFixed(2)}) drop-shadow(0 18px 28px rgba(0,0,0,0.5))`,
            }}
          />

          {/* Employee swaps happy -> shocked on "إنت ليه تشتغل موظف؟" */}
          <CharacterPoseSwap
            poseASrc={staticFile("assets/char_employee_happy.png")}
            poseBSrc={staticFile("assets/char_employee_shocked.png")}
            pose={shocked ? "B" : "A"}
            cx={302}
            cy={1175 + bob}
            heightPx={775}
            shadowMode="glow"
            bottomFeatherPct={6}
          />

          {/* Mentor pointing LEFT straight at the employee */}
          <Img
            src={staticFile("assets/char_mentor_pointing.png")}
            style={{
              position: "absolute",
              left: 772,
              top: 1170 - bob * 0.6,
              height: 785,
              width: "auto",
              transform: "translate(-50%, -50%)",
              filter:
                "drop-shadow(0 0 26px rgba(245,216,168,0.28)) drop-shadow(0 22px 34px rgba(0,0,0,0.6))",
            }}
          />

          {/* Employee shocked reply pill: أنا؟! */}
          {t >= 44.85 && t < 47.92 && (
            <div
              style={{
                position: "absolute",
                left: 270,
                top: 660,
                transform: `translate(-50%, -50%) scale(${spring({
                  frame: Math.max(0, frame - f(44.85)),
                  fps,
                  config: SPRING_MID,
                }).toFixed(3)})`,
              }}
            >
              <StatusPill label="أنا؟!" subEn="ME?!" tone="muted" />
            </div>
          )}

          {/* Golden punch pill: لأ إنت ممكن! */}
          {t >= 47.92 && (
            <div
              style={{
                position: "absolute",
                left: 540,
                top: 520,
                transform: `translate(-50%, -50%) scale(${spring({
                  frame: Math.max(0, frame - f(47.92)),
                  fps,
                  config: SPRING_MID,
                }).toFixed(3)})`,
              }}
            >
              <StatusPill
                label="لأ إنت ممكن!"
                subEn="YES, YOU CAN"
                tone="gold"
                style={{
                  background: "linear-gradient(135deg, #C9A25B 0%, #F5D8A8 100%)",
                  color: COLORS.darkText,
                  borderColor: "#FFF8EA",
                  padding: "14px 40px 18px",
                }}
              />
            </div>
          )}
        </CameraZoom>

        <ConnectedBilingualBlock
          top={150}
          fadeOutAt={48.68}
          enTokens={[
            { text: "Why", at: 42.88 },
            { text: "stay", at: 43.1 },
            { text: "an", at: 43.25 },
            { text: "employee?", at: 43.38 },
            { text: "Own", at: 44.1, gold: true },
            { text: "the", at: 44.28 },
            { text: "company!", at: 44.4, gold: true },
          ]}
          arLines={[
            [
              { text: "إنت ليه تشتغل موظف؟", at: 42.88, size: 46 },
              { text: "ممكن تبقى", at: 43.68, size: 46 },
            ],
            [{ text: "صاحب الشركة!", at: 44.32, size: 60, gold: true }],
          ]}
        />
      </CameraImpulseBumps>
    </AbsoluteFill>
  );

  // Target node for 4D: EXACT SAME MAN transforms into CEO Owner!
  const ceoNode = (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FloatingGoldMotes opacity={0.78} count={20} riseSpeed={1.0} />
      <CameraZoom
        originX="56%"
        originY="50%"
        breatheAmp={0.005}
        breathePeriod={150}
        keys={[
          { frame: f(48.8), scale: 1.08, x: 0, y: 12 },
          { frame: f(52.8), scale: 1.24, x: 24, y: -18, easing: Easing.inOut(Easing.quad) },
          { frame: f(54.1), scale: 0.96, x: -30, y: 12, easing: Easing.out(Easing.cubic) },
          { frame: f(55.75), scale: 1.08, x: -16, y: 0, easing: Easing.inOut(Easing.quad) },
        ]}
      >
        <RadialAura cx="62%" cy="54%" size={880} color="rgba(245,216,168,0.28)" />

        {/* Glowing Company Tower beside him */}
        <div
          style={{
            position: "absolute",
            left: lerp(720, 770, ceoPullBackP),
            top: lerp(985, 955, ceoPullBackP),
            transform: `translate(-50%, -50%) scale(${lerp(1.0, 0.88, ceoPullBackP).toFixed(3)})`,
          }}
        >
          <SelfGlowWrapper selfGlowBlurPx={44} glowOpacity={0.72}>
            <Img
              src={staticFile("assets/icon_company_building.png")}
              style={{ height: 760, width: "auto", display: "block" }}
            />
          </SelfGlowWrapper>
        </div>

        {/* Tiny desaturated old desk in bottom-left revealed on 52.8s pull-back */}
        <div
          style={{
            position: "absolute",
            left: 195,
            top: 1385,
            transform: `translate(-50%, -50%) scale(${lerp(0.65, 1.0, ceoPullBackP).toFixed(3)})`,
            opacity: lerp(0.0, 0.82, ceoPullBackP),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Img
            src={staticFile("assets/icon_modern_desk.png")}
            style={{
              height: 235,
              width: "auto",
              filter: "grayscale(0.85) brightness(0.72) drop-shadow(0 14px 24px rgba(0,0,0,0.55))",
            }}
          />
          <StatusPill label="الوضع القديم" tone="muted" style={{ padding: "5px 18px 7px" }} />
        </div>

        {/* The EXACT SAME MAN as CEO Owner (flips LEFT to glance at his old desk at 53.15s!) */}
        <CharacterPoseSwap
          poseASrc={staticFile("assets/char_ceo_owner.png")}
          poseBSrc={staticFile("assets/char_ceo_owner.png")}
          pose="A"
          cx={lerp(365, 515, ceoPullBackP)}
          cy={1115 + bob * 0.6}
          heightPx={lerp(860, 775, ceoPullBackP)}
          flipX={ceoFlipBack}
          shadowMode="glow"
          bottomFeatherPct={5}
        />

        {/* 3-Step Growth Track */}
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            top: 1580,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            direction: "rtl",
            gap: 12,
            opacity: Math.max(0, 1 - ceoPullBackP * 2.2),
          }}
        >
          {[
            { label: "١. علّمه", at: 49.85 },
            { label: "٢. فتح التجارة", at: 50.85 },
            { label: "٣. صاحب الشركة", at: 51.72 },
          ].map((step, i) => {
            const active = t >= step.at;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  padding: "12px 10px",
                  borderRadius: 18,
                  background: active ? "rgba(245,216,168,0.18)" : "rgba(255,255,255,0.05)",
                  border: `2px solid ${active ? COLORS.goldBorder : "rgba(245,216,168,0.2)"}`,
                  textAlign: "center",
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 28,
                  color: active ? COLORS.gold : "rgba(250,245,238,0.45)",
                  boxShadow: active ? "0 0 24px rgba(245,216,168,0.25)" : undefined,
                  transform: `scale(${active ? 1.04 : 0.96})`,
                }}
              >
                {step.label}
              </div>
            );
          })}
        </div>
      </CameraZoom>

      {/* Top headlines */}
      <ConnectedBilingualBlock
        top={155}
        fadeOutAt={52.68}
        enTokens={[
          { text: "He", at: 49.2 },
          { text: "taught", at: 49.98, gold: true },
          { text: "him,", at: 50.3 },
          { text: "opened", at: 50.88 },
          { text: "trade,", at: 51.16, gold: true },
          { text: "he", at: 51.55 },
          { text: "became", at: 51.65 },
          { text: "the", at: 51.75 },
          { text: "CEO!", at: 51.98, gold: true },
        ]}
        arLines={[
          [
            { text: "علّمه وفتح التجارة", at: 49.98, size: 46 },
            { text: "وبقى صاحب الشركة!", at: 51.55, size: 54, gold: true },
          ],
        ]}
      />

      {t >= 52.8 && (
        <ConnectedBilingualBlock
          top={160}
          fadeOutAt={55.65}
          enTokens={[
            { text: "How", at: 53.5 },
            { text: "was", at: 53.85 },
            { text: "I", at: 54.0 },
            { text: "satisfied", at: 54.24, gold: true },
            { text: "with", at: 54.5 },
            { text: "that", at: 54.65 },
            { text: "old", at: 54.8 },
            { text: "life?!", at: 55.0, gold: true },
          ]}
          arLines={[
            [
              { text: "هو أنا إزاي كنت راضي", at: 53.48, size: 50 },
              { text: "بالوضع ده؟!", at: 54.48, size: 58, gold: true },
            ],
          ]}
        />
      )}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* SHOT 4A: 30.70 -> 34.50 — OverTheShoulderHero looking at glowing Unseen Realm wave */}
      {show4A && (
        <AbsoluteFill style={{ opacity: 1 - prog(t, 34.4, 34.7, softOut) }}>
          <FloatingGoldMotes opacity={0.65} count={16} />
          <CameraZoom
            originX="60%"
            originY="52%"
            breatheAmp={0.005}
            breathePeriod={140}
            keys={[
              { frame: f(30.7), scale: 1.0, x: 0, y: 0 },
              { frame: f(34.5), scale: 1.24, x: -38, y: -18, easing: Easing.inOut(Easing.quad) },
            ]}
          >
            {/* Dashed vertical veil */}
            <svg
              width={VIDEO_WIDTH}
              height={VIDEO_HEIGHT}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <line
                x1={380}
                y1={500}
                x2={380}
                y2={1560}
                stroke="rgba(245,216,168,0.42)"
                strokeWidth={4}
                strokeDasharray="16 14"
              />
              <path
                d={wavePath}
                fill="none"
                stroke="#F5D8A8"
                strokeWidth={10}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 24px rgba(245,216,168,0.85))" }}
              />
              <path
                d={wavePath2}
                fill="none"
                stroke="rgba(201,162,91,0.72)"
                strokeWidth={6}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 18px rgba(201,162,91,0.65))" }}
              />
            </svg>

            <div
              style={{
                position: "absolute",
                left: 715,
                top: 840,
                transform: "translate(-50%, -50%)",
                textAlign: "center",
              }}
            >
              <StatusPill label="عالم المشاعر" subEn="UNSEEN REALM" tone="gold" />
            </div>

            <OverTheShoulderHero
              src="assets/hero_back_ots.png"
              startSec={30.7}
              endSec={34.55}
              height={910}
              fromX={-360}
              toX={-45}
              bottom={0}
            />
          </CameraZoom>

          <ConnectedBilingualBlock
            top={175}
            fadeOutAt={34.35}
            enTokens={[
              { text: "People", at: 30.74 },
              { text: "live", at: 31.3 },
              { text: "feelings", at: 31.7, gold: true },
              { text: "we", at: 33.14 },
              { text: "know", at: 33.36 },
              { text: "nothing", at: 33.64, gold: true },
              { text: "about", at: 34.0 },
            ]}
            arLines={[
              [{ text: "في ناس عايشة مشاعر في الدنيا", at: 30.7, size: 48 }],
              [{ text: "إحنا ما نعرفش عنها حاجة!", at: 33.14, size: 54, gold: true }],
            ]}
          />
        </AbsoluteFill>
      )}

      {/* SHOT 4B: 34.50 -> 40.65 — Happy employee + modern desk + routine tracker */}
      {show4B && (
        <AxisWhipSwap
          id="act4b_in"
          startFrame={f(34.5)}
          endFrame={f(34.5 + WHIP_SNAP_SEC)}
          direction="left"
          mode="in"
          style={{ opacity: 1 - prog(t, 40.62, 40.92, softOut) }}
        >
          <FloatingGoldMotes opacity={0.62} count={18} riseSpeed={1.2} />
          <CameraZoom
            originX="50%"
            originY="50%"
            breatheAmp={0.008}
            breathePeriod={110}
            keys={[
              { frame: f(34.5), scale: 1.0, x: 24, y: 12 },
              { frame: f(40.7), scale: 1.26, x: -24, y: -26, easing: Easing.linear },
            ]}
          >
            <RadialAura cx="62%" cy="56%" size={760} color="rgba(245,216,168,0.22)" />

            {/* Sleek Modern Desk */}
            <Img
              src={staticFile("assets/icon_modern_desk.png")}
              style={{
                position: "absolute",
                left: 345,
                top: 1125,
                height: 440,
                width: "auto",
                transform: "translate(-50%, -50%)",
                filter: "drop-shadow(0 24px 36px rgba(0,0,0,0.58))",
              }}
            />

            {/* Happy Employee holding lunch bag! */}
            <Img
              src={staticFile("assets/char_employee_happy.png")}
              style={{
                position: "absolute",
                left: 745,
                top: 1110 + bob,
                height: 790,
                width: "auto",
                transform: "translate(-50%, -50%)",
                filter:
                  "drop-shadow(0 0 26px rgba(245,216,168,0.26)) drop-shadow(0 22px 34px rgba(0,0,0,0.6))",
              }}
            />
          </CameraZoom>

          {/* 8:00 AM -> 5:00 PM -> Lunch Routine Tracker (Fixed HUD — ZERO edge clipping!) */}
          <div
            style={{
              position: "absolute",
              left: 74,
              right: 74,
              bottom: 135,
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              direction: "rtl",
              gap: 14,
              zIndex: 25,
            }}
          >
            {[
              { label: "٨:٠٠ ص", idx: 1 },
              { label: "٥:٠٠ م", idx: 2 },
              { label: "الغدا ✓", idx: 3 },
            ].map((st) => {
              const active = routineStep >= st.idx;
              return (
                <div
                  key={st.idx}
                  style={{
                    flex: 1,
                    padding: "12px 10px",
                    borderRadius: 18,
                    background: active ? "rgba(79,179,120,0.26)" : "rgba(255,255,255,0.06)",
                    border: `2px solid ${active ? "#4FB378" : "rgba(245,216,168,0.22)"}`,
                    textAlign: "center",
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 32,
                    color: active ? "#E8FFF0" : "rgba(250,245,238,0.48)",
                    boxShadow: active ? "0 0 22px rgba(79,179,120,0.32)" : undefined,
                    transform: `scale(${active ? 1.04 : 0.97})`,
                  }}
                >
                  {st.label}
                </div>
              );
            })}
          </div>

          <ConnectedBilingualBlock
            top={155}
            fadeOutAt={40.48}
            enTokens={[
              { text: "A", at: 34.55 },
              { text: "happy,", at: 35.62, gold: true },
              { text: "satisfied", at: 35.98, gold: true },
              { text: "employee", at: 36.22 },
              { text: "—", at: 36.5 },
              { text: "work,", at: 37.6 },
              { text: "lunch,", at: 38.88 },
              { text: "repeat!", at: 39.6 },
            ]}
            arLines={[
              [{ text: "واحد عايش مبسوط ومرضي", at: 34.52, size: 50, gold: true }],
              [{ text: "موظف الصبح ← يشتغل ← راجع بالغدا", at: 36.22, size: 40 }],
            ]}
          />
        </AxisWhipSwap>
      )}

      {/* SHOT 4C -> 4D: SilhouetteMatchCut transforms the exact same man from Employee -> CEO! */}
      {show4C && (
        <AxisWhipSwap
          id="act4c_in"
          startFrame={f(40.65)}
          endFrame={f(40.65 + WHIP_SNAP_SEC)}
          direction="left"
          mode="in"
        >
          <SilhouetteMatchCut
            strobeStartFrame={f(48.82)}
            sourceBg="transparent"
            targetBg="transparent"
            sourceNode={shot4CContent}
            targetNode={ceoNode}
          />
          {!is4D && <div style={{ display: "none" }} />}
        </AxisWhipSwap>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// ACT V — 55.70s -> 75.50s (Crimson Pivot -> 4 Clean Borderless Doors -> Golden Finale)
// ============================================================================
const ActV: React.FC<{ t: number; frame: number; fps: number }> = ({
  t,
  frame,
  fps,
}) => {
  if (t < 55.68) return null;
  const f = (sec: number) => Math.round(sec * fps);

  // 5A: Crimson Studio Pivot (55.70 -> 60.90)
  const show5A = t < 61.18;
  // 5B: 4 Clean Borderless Doors of Obedience (60.90 -> 68.20)
  const doors = [
    {
      id: "d1",
      start: 60.9,
      end: 62.22,
      src: "assets/scene_quran_circle.png",
      ar: "تخيّل إنك ممكن تطلب العلم!",
      en: "Imagine seeking knowledge!",
      height: 470,
      sway: false,
    },
    {
      id: "d2",
      start: 62.22,
      end: 63.6,
      src: "assets/icon_open_mushaf.png",
      ar: "تخيّل إنك ممكن تحفظ القرآن!",
      en: "Imagine memorizing the Quran!",
      height: 560,
      sway: false,
    },
    {
      id: "d3",
      start: 63.6,
      end: 66.24,
      src: "assets/icon_tasbih_beads.png",
      ar: "أوراد في الذكر في اليوم!",
      en: "Daily remembrance of Allah!",
      height: 760,
      sway: true,
    },
    {
      id: "d4",
      start: 66.24,
      end: 68.2,
      src: "assets/icon_charity_food.png",
      ar: "تخيّل إنك ممكن تطعم فقراء!",
      en: "Imagine feeding the poor!",
      height: 440,
      sway: false,
    },
  ];

  // 5C: Grand Finale (68.20 -> 75.50)
  const show5C = t >= 68.18;
  const auraBreath = 1 + Math.sin(t * 2.5) * 0.08;
  const breatheY = Math.sin(t * 2.0) * 4;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* SHOT 5A: PixelMosaicWipe into Crimson Studio! */}
      {show5A && (
        <PixelMosaicWipe
          startFrame={f(55.7)}
          endFrame={f(56.25)}
          tileSize={30}
          direction="rtl"
          accentColor="#D23434"
        >
          <AbsoluteFill
            style={{
              opacity: 1 - prog(t, 60.86, 61.16, softOut),
            }}
          >
            <CornerSpotlightBackdrop
              mode="crimsonStudio"
              hotGlow={0.88 + Math.sin(t * 3.1) * 0.1}
              spotScale={1.06 + Math.sin(t * 1.4) * 0.03}
            />
            <CameraImpulseBumps
              id="act5_ghabn"
              bumps={[
                {
                  startFrame: f(59.66),
                  peakFrame: f(59.76),
                  endFrame: f(59.96),
                  dxPx: -28,
                  blurPeak: 14,
                },
                {
                  startFrame: f(60.0),
                  peakFrame: f(60.08),
                  endFrame: f(60.26),
                  dxPx: 28,
                  blurPeak: 9,
                },
              ]}
            >
              <CameraZoom
                originX="50%"
                originY="52%"
                breatheAmp={0.006}
                breathePeriod={130}
                keys={[
                  { frame: f(55.7), scale: 1.0, x: 0, y: 12 },
                  { frame: f(58.4), scale: 1.18, x: 16, y: -18, easing: Easing.inOut(Easing.quad) },
                  { frame: f(60.95), scale: 1.32, x: -16, y: -32, easing: Easing.inOut(Easing.quad) },
                ]}
              >
                <Img
                  src={staticFile("assets/hero_thinking.png")}
                  style={{
                    position: "absolute",
                    left: 540,
                    top: 1230 + breatheY,
                    height: 870,
                    width: "auto",
                    transform: "translate(-50%, -50%)",
                    filter:
                      "drop-shadow(0 0 38px rgba(255,100,100,0.28)) drop-shadow(0 24px 38px rgba(0,0,0,0.65))",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, #000 0%, #000 88%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, #000 0%, #000 88%, transparent 100%)",
                  }}
                />
              </CameraZoom>

              {t < 57.52 && (
                <ConnectedBilingualBlock
                  top={180}
                  fadeOutAt={57.42}
                  enTokens={[
                    { text: "That", at: 55.75 },
                    { text: "was", at: 56.0 },
                    { text: "just", at: 56.25 },
                    { text: "the", at: 56.4 },
                    { text: "worldly", at: 56.48, gold: true },
                    { text: "life!", at: 56.66, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "هنا ده", at: 55.72, size: 54 },
                      { text: "أهل الدنيا!", at: 56.48, size: 68, gold: true },
                    ],
                  ]}
                />
              )}

              {t >= 57.52 && (
                <ConnectedBilingualBlock
                  top={175}
                  fadeOutAt={60.85}
                  enTokens={[
                    { text: "Imagine", at: 57.6 },
                    { text: "the", at: 58.1 },
                    { text: "acts", at: 58.4 },
                    { text: "of", at: 58.6 },
                    { text: "worship", at: 58.7, gold: true },
                    { text: "you're", at: 59.2 },
                    { text: "missing!", at: 59.66, gold: true },
                  ]}
                  arLines={[
                    [{ text: "تخيّل إن في طاعات إنت", at: 57.54, size: 46 }],
                    [{ text: "مغبون فيها ومضيّعها!", at: 59.66, size: 62, neg: true }],
                  ]}
                />
              )}
            </CameraImpulseBumps>
          </AbsoluteFill>
        </PixelMosaicWipe>
      )}

      {/* SHOT 5B: 4 CLEAN, BORDERLESS, FULL-FOCUS DOORS (ZERO boxes, ZERO 1-2-3-4!) */}
      {doors.map((d) => {
        if (t < d.start - 0.02 || t > d.end + 0.25) return null;
        const exitOp = 1 - prog(t, d.end - 0.04, d.end + 0.22, softOut);
        const swayDeg = d.sway ? Math.sin((t - d.start) * 3.1) * 5.2 : 0;

        return (
          <AxisWhipSwap
            key={d.id}
            id={`door_${d.id}`}
            startFrame={f(d.start)}
            endFrame={f(d.start + 0.26)}
            direction="left"
            mode="in"
            style={{ opacity: exitOp }}
          >
            <AbsoluteFill style={{ background: ESPRESSO_BG }}>
              <FloatingGoldMotes opacity={0.78} count={18} riseSpeed={1.1} />
              <CameraZoom
                originX="50%"
                originY="52%"
                breatheAmp={0.005}
                breathePeriod={130}
                keys={[
                  { frame: f(d.start), scale: 1.0, x: 0, y: 12 },
                  { frame: f(d.end + 0.1), scale: 1.32, x: 0, y: -24, easing: Easing.out(Easing.quad) },
                ]}
              >
                <RadialAura cx="50%" cy="54%" size={860} color="rgba(245,216,168,0.28)" />

                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "56%",
                    transform: `translate(-50%, -50%) rotate(${swayDeg.toFixed(2)}deg)`,
                    transformOrigin: d.sway ? "50% 8%" : "50% 50%",
                  }}
                >
                  <SelfGlowWrapper selfGlowBlurPx={42} glowOpacity={0.82}>
                    <Img
                      src={staticFile(d.src)}
                      style={{
                        height: d.height,
                        width: "auto",
                        display: "block",
                      }}
                    />
                  </SelfGlowWrapper>
                </div>
              </CameraZoom>

              <ConnectedBilingualBlock
                top={205}
                fadeOutAt={d.end - 0.05}
                enTokens={d.en.split(" ").map((word, idx) => ({
                  text: word,
                  at: d.start + 0.06 + idx * 0.06,
                  gold: idx >= d.en.split(" ").length - 2,
                }))}
                arLines={[
                  [{ text: d.ar, at: d.start + 0.04, size: 58, gold: true }],
                ]}
              />
            </AbsoluteFill>
          </AxisWhipSwap>
        );
      })}

      {/* SHOT 5C: GRAND FINALE (68.20 -> 75.50) */}
      {show5C && (
        <RadialZoomThroughCut
          mode="in"
          startFrame={f(68.2)}
          endFrame={f(68.62)}
          maxBlurPx={16}
          echoCount={4}
        >
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 45%, #5A3B21 0%, #2C1B12 56%, #160C07 100%)",
              overflow: "hidden",
            }}
          >
            <RadialAura
              cx="50%"
              cy="46%"
              size={1040 * auraBreath}
              color="rgba(245,216,168,0.44)"
            />
            <FloatingGoldMotes opacity={0.95} count={24} riseSpeed={1.4} />

            <CameraZoom
              originX="50%"
              originY="50%"
              breatheAmp={0.005}
              breathePeriod={160}
              keys={[
                { frame: f(68.2), scale: 1.0, x: 0, y: 12 },
                { frame: f(75.5), scale: 1.24, x: 0, y: -32, easing: Easing.inOut(Easing.quad) },
              ]}
            >
              {/* Majestic Golden Doors with SELF_GLOW_BLUR_PX halo */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "49%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <SelfGlowWrapper selfGlowBlurPx={SELF_GLOW_BLUR_PX} glowOpacity={0.92}>
                  <Img
                    src={staticFile("assets/icon_golden_doors.png")}
                    style={{
                      height: 860,
                      width: "auto",
                      display: "block",
                    }}
                  />
                </SelfGlowWrapper>
              </div>

              {/* Hero standing reverently in front of the golden doors with hand on heart */}
              <Img
                src={staticFile("assets/hero_hand_on_heart.png")}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 1345 + breatheY,
                  height: 660,
                  width: "auto",
                  transform: "translate(-50%, -50%)",
                  filter:
                    "drop-shadow(0 0 28px rgba(245,216,168,0.42)) drop-shadow(0 24px 36px rgba(0,0,0,0.68))",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, #000 0%, #000 86%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to bottom, #000 0%, #000 86%, transparent 100%)",
                }}
              />
            </CameraZoom>

            {/* Closing Narrative Lines synced to voiceover */}
            {t < 70.96 && (
              <ConnectedBilingualBlock
                top={160}
                fadeOutAt={70.82}
                enTokens={[
                  { text: "The", at: 68.3 },
                  { text: "doors", at: 68.55, gold: true },
                  { text: "of", at: 68.85 },
                  { text: "bliss", at: 69.0, gold: true },
                  { text: "in", at: 69.6 },
                  { text: "this", at: 69.72 },
                  { text: "world", at: 69.82 },
                  { text: "are", at: 70.2 },
                  { text: "immense!", at: 70.44, gold: true },
                ]}
                arLines={[
                  [{ text: "أبواب النعيم في الدنيا", at: 68.22, size: 58, gold: true }],
                  [{ text: "عظيمة!", at: 70.35, size: 68, gold: true }],
                ]}
              />
            )}

            {t >= 70.96 && t < 72.64 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 210,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <PerWordBlurText
                  fontSize={74}
                  color={COLORS.creamText}
                  glowColor="rgba(210,52,52,0.88)"
                  words={[
                    { text: "إحنا", atFrame: f(70.98), glow: true },
                    { text: "مغبونين!", atFrame: f(71.22), glow: true },
                  ]}
                />
              </div>
            )}

            {t >= 72.64 && (
              <ConnectedBilingualBlock
                top={160}
                enTokens={[
                  { text: "So", at: 72.7 },
                  { text: "many", at: 72.95 },
                  { text: "doors", at: 73.26, gold: true },
                  { text: "of", at: 73.5 },
                  { text: "obedience", at: 73.66, gold: true },
                  { text: "left", at: 73.95 },
                  { text: "unopened...", at: 74.08, gold: true },
                ]}
                arLines={[
                  [{ text: "في أبواب كتير في الطاعات", at: 72.66, size: 52 }],
                  [{ text: "مضيّعينها!", at: 74.04, size: 68, gold: true }],
                ]}
              />
            )}
          </AbsoluteFill>
        </RadialZoomThroughCut>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION: Video04AbwabAlnaeimV2 (Crown-Jewel Showcase)
// Zero edits to src/engine/ — pure composition of promoted primitives!
// ============================================================================
export const Video04AbwabAlnaeimV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      {/* PERSISTENT BASE BACKDROP — GUARANTEES ZERO BLACK FLASHES */}
      <AbsoluteFill style={{ background: ESPRESSO_BG }} />

      {/* MASTER AUDIO + MINIMAL ORGANIC IRIS SFX ONLY (baked-in whooshes preserved) */}
      <MasterAudioTrack src="audio/video04_clean.wav" volume={1.0} />
      <OrganicSfxLayer
        cues={[
          { atSec: 20.65, sfx: "iris_organic", volume: 0.16, durationSec: 0.9 },
          { atSec: 30.1, sfx: "iris_organic", volume: 0.16, durationSec: 0.9 },
        ]}
      />

      {/* 5-ACT DIRECTOR MASTERPIECE */}
      <ActI t={t} frame={frame} fps={fps} />
      <ActII t={t} frame={frame} fps={fps} />
      <ActIII t={t} frame={frame} fps={fps} />
      <ActIV t={t} frame={frame} fps={fps} />
      <ActV t={t} frame={frame} fps={fps} />

      {/* SILKY FINAL FADE TO BLACK (74.80s -> 75.47s) */}
      <FadeToBlack startFrame={f(74.8)} endFrame={f(75.47)} />
    </AbsoluteFill>
  );
};
