import React from "react";
import {
  AbsoluteFill,
  Img,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BehindHeroText,
  COLORS,
  ConnectedBilingualBlock,
  CrimsonMoodLayer,
  ESPRESSO_BG,
  FONT_AR,
  FONT_EN,
  gentleSin,
  lerp,
  LightFlashReveal,
  MasterAudioTrack,
  MAX_CAM_BLUR,
  midSmooth,
  OrganicSfxLayer,
  OverTheShoulderHero,
  PopAsset,
  prog,
  ProhibitionStamp,
  SfxCue,
  SideEditorialCallout,
  softOut,
  SPRING_MID,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  band,
} from "../engine";

// ============================================================================
// SUBTLE AMBIENT PARALLAX DEPTH LAYER (0.45x camera speed -> AE 3D depth feel)
// ============================================================================
const AmbientParallaxLayer: React.FC<{ camX: number; camY: number; scale: number }> = ({
  camX,
  camY,
  scale,
}) => {
  const px = -camX * 0.45;
  const py = -camY * 0.45;
  const pScale = 1 + (scale - 1) * 0.35;

  const orbs = [
    { x: 220, y: 420, r: 260, op: 0.08 },
    { x: 960, y: 1280, r: 340, op: 0.06 },
    { x: 1580, y: 140, r: 320, op: 0.09 },
    { x: 2100, y: 980, r: 280, op: 0.07 },
    { x: 640, y: -180, r: 220, op: 0.06 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "540px 960px",
        transform: `scale(${pScale.toFixed(4)})`,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 4000,
          height: 3000,
          transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0px)`,
        }}
      >
        {/* Subtle warm radial depth orbs */}
        {orbs.map((o, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: o.x - o.r,
              top: o.y - o.r,
              width: o.r * 2,
              height: o.r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(245,216,168,${o.op}) 0%, rgba(245,216,168,0) 70%)`,
            }}
          />
        ))}
        {/* Ultra-faint architectural dot-grid for tactile motion perception */}
        <svg
          width="3600"
          height="2600"
          style={{ position: "absolute", left: -400, top: -600, opacity: 0.055 }}
        >
          <defs>
            <pattern id="depthDots" width="120" height="120" patternUnits="userSpaceOnUse">
              <circle cx="60" cy="60" r="2.2" fill="#F5D8A8" />
            </pattern>
          </defs>
          <rect width="3600" height="2600" fill="url(#depthDots)" />
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// KEYFRAMED 2D LIVING CAMERA EVALUATOR (X, Y, SCALE — purposeful every 2-3s!)
// ============================================================================
type CamPose = { x: number; y: number; scale: number };

function evalLivingCamera(t: number): CamPose {
  // Base pose: Station 1 (Hero centered at worldX=0, worldY=0)
  let x = 0;
  let y = 0;
  let scale = 1.0;

  // 1. Subtle breathing push-in on Beat 1 (0.00 -> 1.95s)
  const b1 = prog(t, 0.0, 1.95, gentleSin);
  scale += b1 * 0.07;

  // 2. Accent Push-In on "الحرام" (1.96 -> 2.38s) -> 1.07 -> 1.24
  const punchHaram = prog(t, 1.96, 2.38, midSmooth);
  scale += punchHaram * 0.17;
  y -= punchHaram * 45;

  // 3. Reframe RIGHT inside Station 1 to welcome Golden Mask (2.45 -> 2.95s)
  const toMask = prog(t, 2.45, 2.95, midSmooth);
  x += toMask * 250;
  y += toMask * 75;
  scale -= toMask * 0.14; // 1.24 -> 1.10

  // 4. Gentle pull-back to frame Hero + Mask + Behind-Text together (3.68 -> 4.20s)
  const wide1 = prog(t, 3.68, 4.20, midSmooth);
  x -= wide1 * 110; // x = 140
  y -= wide1 * 30;  // y = 0
  scale -= wide1 * 0.06; // 1.04

  // 5. DIAGONAL 2D OPEN-WORLD GLIDE to Station 2 (Bank Building at worldX=1320, worldY=-360)
  // Distance is only ~1240px diagonally -> Bank enters upper-right AS Hero exits down-left!
  const glideToBank = prog(t, 6.15, 6.72, midSmooth);
  x += glideToBank * (1320 - 140);
  y += glideToBank * (-360 - 0);
  scale -= glideToBank * 0.04; // 1.00 wide on full bank building

  // 6. REAL CAMERA PUSH-IN & TILT-UP directly onto the Bank Billboard (10.75 -> 11.30s)
  const pushBillboard = prog(t, 10.75, 11.30, midSmooth);
  scale += pushBillboard * 0.50; // 1.00 -> 1.50!!
  y -= pushBillboard * 135;      // centers billboard in frame!

  // 7. Extra Accent Punch on "ربا!" (13.42 -> 13.78s)
  const punchRiba = prog(t, 13.42, 13.78, midSmooth);
  scale += punchRiba * 0.12;     // 1.50 -> 1.62!

  // 8. Pull-Back & Reframe for OTS Hero + Red 🚫 (15.65 -> 16.20s)
  const pullOts = prog(t, 15.65, 16.20, midSmooth);
  scale -= pullOts * 0.60;       // 1.62 -> 1.02
  y += pullOts * 135;            // back to y = -360
  x -= pullOts * 70;             // slight left shift for OTS balance

  // 9. Accent Push-In onto gleaming "فائدة ✨" Billboard on Light Flash (18.75 -> 19.30s)
  const pushInterest = prog(t, 18.75, 19.30, midSmooth);
  scale += pushInterest * 0.44;  // 1.02 -> 1.46!
  y -= pushInterest * 125;       // centers billboard again!
  x += pushInterest * 70;        // recenter x = 1320

  return { x, y, scale };
}

const SFX_CUES: SfxCue[] = [
  { atSec: 1.96, sfx: "cinema_boom", volume: 0.22, durationSec: 0.75 },
  { atSec: 2.45, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 6.15, sfx: "whoosh_deep", volume: 0.23, durationSec: 0.90 },
  { atSec: 10.75, sfx: "air_swipe", volume: 0.18, durationSec: 0.75 },
  { atSec: 13.44, sfx: "cinema_boom", volume: 0.23, durationSec: 0.75 },
  { atSec: 15.65, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 18.70, sfx: "warm_chime", volume: 0.24, durationSec: 1.10 },
];

// ============================================================================
// PREVIEW 20s: TRUE 2D OPEN-WORLD + LIVING CAMERA + SCENE-INTEGRATED TEXT
// ============================================================================
export const Preview20sOpenWorld2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalLivingCamera(t);
  const prevCam = evalLivingCamera(prevT);
  const vel = Math.hypot(cam.x - prevCam.x, cam.y - prevCam.y) + Math.abs(cam.scale - prevCam.scale) * 260;
  const camBlur = Math.min(MAX_CAM_BLUR, vel * 0.055);

  const crimsonOp = band(t, 15.60, 16.05, 18.45, 18.85);
  const s2Ots = band(t, 15.65, 16.20, 18.55, 18.98);
  const s2BillboardInterest = prog(t, 18.84, 18.92, softOut);
  const endFade = prog(t, 20.05, 20.50, softOut);

  // Word-by-word kinetic reveals INSIDE the Bank Billboard (zero redundant Arabic above!)
  const bbBankOp = prog(t, 10.80, 11.02, softOut);
  const bbOfferOp = prog(t, 11.66, 11.90, softOut);
  const bbRibaP =
    t >= 13.44
      ? spring({ frame: Math.max(0, frame - Math.round(13.44 * fps)), fps, config: SPRING_MID })
      : 0;
  const bbRibaOp = prog(t, 13.42, 13.60, softOut);
  const bbMarketOp = prog(t, 13.98, 14.20, softOut);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      <MasterAudioTrack src="audio/new_riba_full_78s.wav" endAt={1230} />
      <OrganicSfxLayer cues={SFX_CUES} />

      <CrimsonMoodLayer opacity={crimsonOp} />

      {/* 0.45x Parallax Depth Layer */}
      <AmbientParallaxLayer camX={cam.x} camY={cam.y} scale={cam.scale} />

      {/* ==================================================================== */}
      {/* TRUE 2D OPEN-WORLD CANVAS (Tight 1240px diagonal spacing, ZERO void) */}
      {/* ==================================================================== */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${VIDEO_WIDTH / 2}px ${VIDEO_HEIGHT / 2}px`,
          transform: `scale(${cam.scale.toFixed(4)})`,
          filter: camBlur > 0.25 ? `blur(${camBlur.toFixed(2)}px)` : undefined,
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 3200,
            height: 2600,
            transform: `translate3d(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px, 0px)`,
          }}
        >
          {/* ================================================================ */}
          {/* STATION 1 (worldX = 0, worldY = 0): HERO + GOLDEN MASK           */}
          {/* ================================================================ */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1480, height: 1920 }}>
            <BehindHeroText
              text="لطيف ظريف"
              subEn="NICE & PLEASANT"
              at={4.28}
              fadeOutAt={6.05}
              top={860}
              size={145}
              opacityMax={0.25}
            />

            {/* Hero centered at x=540, bottom=140 -> head top sits at y=830 */}
            <div
              style={{
                position: "absolute",
                left: 540,
                bottom: 140,
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.62))",
                zIndex: 14,
              }}
            >
              <Img src={staticFile("assets/hero_explaining.png")} style={{ height: 950, width: "auto" }} />
            </div>

            {/* Golden Mask lives physically to the right of Hero in the 2D world! */}
            <PopAsset
              src="assets/icon_gold_mask.png"
              at={2.60}
              fadeOutAt={6.40}
              height={420}
              left={865}
              bottom={470}
              rotate={6}
              glow="rgba(245,216,168,0.38)"
              zIndex={15}
            />

            {/* SCENE-INTEGRATED TEXT 1: Tight 60px directly above Hero's head (top: 555, NOT ceiling!) */}
            <ConnectedBilingualBlock
              top={555}
              fadeOutAt={2.40}
              enSize={26}
              enTokens={[
                { text: "The first thing", at: 0.0 },
                { text: "done by", at: 0.44 },
                { text: "Satan", at: 0.60, gold: true },
                { text: "to", at: 1.02 },
                { text: "beautify", at: 1.50, gold: true },
                { text: "HARAM", at: 1.98, neg: true },
              ]}
              arLines={[
                [
                  { text: "فأول حاجة", at: 0.0, size: 50 },
                  { text: "عملها", at: 0.44, size: 48 },
                  { text: "الشيطان", at: 0.60, size: 60, gold: true },
                ],
                [
                  { text: "علشان", at: 1.02, size: 48 },
                  { text: "يزيّن", at: 1.50, size: 58, gold: true },
                  { text: "الحرام", at: 1.98, size: 68, neg: true },
                ],
              ]}
            />

            {/* SCENE-INTEGRATED TEXT 2: Editorial Callout directly above the Golden Mask! */}
            <SideEditorialCallout
              side="left"
              offsetX={810}
              top={760}
              at={2.68}
              fadeOutAt={3.64}
              enText="HE CHANGED ITS NAME"
              arWords={[
                { text: "غيّر", at: 2.70, size: 68, gold: true },
                { text: "اسمه", at: 3.06, size: 64 },
              ]}
            />

            {/* SCENE-INTEGRATED TEXT 3: Tight above Hero + Mask together */}
            <div style={{ position: "absolute", left: 140, top: 0, width: 1080, height: 1920 }}>
              <ConnectedBilingualBlock
                top={565}
                fadeOutAt={6.12}
                enSize={25}
                enTokens={[
                  { text: "and gave it a", at: 3.72 },
                  { text: "nice, pleasant", at: 4.34, gold: true },
                  { text: "name", at: 4.10 },
                  { text: "loved by the soul!", at: 5.02, gold: true },
                ]}
                arLines={[
                  [
                    { text: "وجاب له", at: 3.72, size: 48 },
                    { text: "اسم", at: 4.10, size: 50 },
                    { text: "لطيف", at: 4.34, size: 58, gold: true },
                    { text: "ظريف", at: 4.58, size: 58, gold: true },
                  ],
                  [
                    { text: "تحبّه", at: 5.02, size: 50 },
                    { text: "النفس", at: 5.44, size: 60, gold: true },
                    { text: "كده!", at: 5.68, size: 48 },
                  ],
                ]}
              />
            </div>
          </div>

          {/* ================================================================ */}
          {/* STATION 2 (worldX = 1320, worldY = -360): BANK BUILDING + SIGN   */}
          {/* Positioned diagonally up-right — enters frame as Hero exits!     */}
          {/* ================================================================ */}
          <div style={{ position: "absolute", left: 1320, top: -360, width: 1080, height: 1920 }}>
            {/* Real 2D Bank Building (bottom: 245 -> billboard sits at y = 740..930) */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 245,
                width: 960,
                height: 933,
                transform: `translateX(calc(-50% + ${(s2Ots * 145).toFixed(1)}px)) scale(${lerp(1.0, 0.80, s2Ots).toFixed(3)})`,
                filter: `${s2Ots > 0.05 ? `blur(${(s2Ots * 4.5).toFixed(1)}px) ` : ""}drop-shadow(0 30px 48px rgba(0,0,0,0.62))`,
                zIndex: 10,
              }}
            >
              <Img
                src={staticFile("assets/scene_bank_building.png")}
                style={{ width: 960, height: 933, display: "block" }}
              />

              {/* SCENE-INTEGRATED ENGLISH MICRO-BAR: 32px directly above the Billboard top edge! */}
              {t >= 10.78 && t <= 15.68 && (
                <div
                  style={{
                    position: "absolute",
                    left: "16%",
                    width: "68%",
                    top: "-2.2%",
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 6,
                    direction: "ltr",
                    opacity: 1 - prog(t, 15.48, 15.65, softOut),
                  }}
                >
                  {[
                    { text: "Such-and-such Bank:", at: 10.80, gold: true },
                    { text: "Highest", at: 11.66 },
                    { text: "RIBA", at: 13.44, gold: true },
                    { text: "in the market!", at: 13.98 },
                  ].map((en, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontFamily: FONT_EN,
                        fontWeight: 700,
                        fontSize: 19,
                        color: en.gold ? COLORS.gold : COLORS.creamTextSoft,
                        textShadow: "0 3px 10px rgba(0,0,0,0.75)",
                        opacity: prog(t, en.at, en.at + 0.14, softOut),
                      }}
                    >
                      {en.text}
                    </span>
                  ))}
                </div>
              )}

              {/* KINETIC WORD-BY-WORD ARABIC PRINTED DEAD-CENTER INSIDE THE WHITE BILLBOARD! */}
              {/* NO redundant Arabic above the screen — the billboard IS the typography! */}
              <div
                style={{
                  position: "absolute",
                  left: "25%",
                  top: "4.2%",
                  width: "50%",
                  height: "17.0%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  direction: "rtl",
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 31,
                    color: COLORS.darkText,
                    lineHeight: 1.08,
                    opacity: bbBankOp,
                    transform: `translateY(${((1 - bbBankOp) * 10).toFixed(1)}px)`,
                  }}
                >
                  البنك الفلاني
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    flexWrap: "nowrap",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 23,
                      color: COLORS.darkTextSub,
                      whiteSpace: "nowrap",
                      opacity: bbOfferOp,
                    }}
                  >
                    نتميّز بأعلى {s2BillboardInterest > 0.5 ? "نسبة" : "قيمة"}
                  </span>
                  {s2BillboardInterest < 0.5 ? (
                    <span
                      style={{
                        fontFamily: FONT_AR,
                        fontWeight: 700,
                        fontSize: 32,
                        color: COLORS.creamText,
                        backgroundColor: COLORS.crimson,
                        padding: "0px 14px 5px",
                        borderRadius: 9,
                        boxShadow: "0 0 24px rgba(210,52,52,0.95)",
                        opacity: bbRibaOp,
                        transform: `scale(${(0.75 + 0.35 * bbRibaP).toFixed(3)})`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      ربا
                    </span>
                  ) : (
                    <span
                      style={{
                        fontFamily: FONT_AR,
                        fontWeight: 700,
                        fontSize: 31,
                        color: COLORS.creamText,
                        backgroundColor: COLORS.greenBadge,
                        padding: "0px 15px 5px",
                        borderRadius: 9,
                        boxShadow: "0 0 24px rgba(46,125,79,0.85)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      فائدة ✨
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 23,
                      color: COLORS.darkTextSub,
                      whiteSpace: "nowrap",
                      opacity: bbMarketOp,
                    }}
                  >
                    في السوق!
                  </span>
                </div>
              </div>

              <ProhibitionStamp size={165} progress={s2Ots} top="12.7%" />
            </div>

            {/* SCENE-INTEGRATED TEXT 4: Tight above the Bank Billboard (top: 525, ~60px above roof!) */}
            <ConnectedBilingualBlock
              top={525}
              fadeOutAt={10.68}
              enSize={25}
              enTokens={[
                { text: "Imagine walking down the street", at: 6.88 },
                { text: "and seeing a huge billboard", at: 7.80, gold: true },
                { text: "that says...", at: 10.08 },
              ]}
              arLines={[
                [
                  { text: "لو إنت ماشي في الشارع", at: 6.88, size: 48 },
                  { text: "فلقيت يافطة كبيرة", at: 7.64, size: 52, gold: true },
                ],
                [
                  { text: "مكتوب عليها إيه؟", at: 10.08, size: 52 },
                ],
              ]}
            />

            {/* SCENE-INTEGRATED TEXT 5: OTS Reaction tight above Billboard (top: 545) */}
            <ConnectedBilingualBlock
              top={545}
              fadeOutAt={17.46}
              enSize={26}
              enTokens={[
                { text: "That sign is", at: 15.78 },
                { text: "SHOCKING —", at: 16.12, neg: true },
                { text: "nobody would go near it!", at: 16.42 },
              ]}
              arLines={[
                [
                  { text: "اليافطة دي", at: 15.78, size: 50 },
                  { text: "صادمة!", at: 16.12, size: 60, neg: true },
                ],
                [
                  { text: "ما تخليش حد يروح!", at: 16.42, size: 50 },
                ],
              ]}
            />

            {/* SCENE-INTEGRATED TEXT 6: Right above the gleaming "فائدة" Billboard */}
            <ConnectedBilingualBlock
              top={595}
              fadeOutAt={20.30}
              enSize={23}
              enTokens={[
                { text: "So we simply call", at: 17.50 },
                { text: "RIBA", at: 19.44, neg: true },
                { text: "'INTEREST'!", at: 19.62, gold: true },
              ]}
              arLines={[
                [
                  { text: "خلاص ببساطة نسمّي", at: 17.50, size: 42 },
                  { text: "الربا", at: 19.44, size: 48, neg: true },
                  { text: "فائدة!", at: 19.62, size: 52, gold: true },
                ],
              ]}
            />
          </div>
        </div>
      </div>

      {/* OTS Hero sits in screen-space foreground so it has true 1.2x foreground parallax! */}
      <OverTheShoulderHero progress={s2Ots} height={900} fromX={-360} toX={-25} />

      {/* Warm Light Flash Reveal at 18.70s */}
      <LightFlashReveal startSec={18.68} />

      {/* Clean Fade Out */}
      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.darkFade,
            opacity: endFade,
            zIndex: 90,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
