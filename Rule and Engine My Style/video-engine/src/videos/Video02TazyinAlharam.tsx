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
  band,
  BehindHeroText,
  CircularIrisWipe,
  COLORS,
  ConnectedBilingualBlock,
  CREAM_BG,
  CrimsonMoodLayer,
  ESPRESSO_BG,
  FONT_AR,
  FONT_EN,
  gentleSin,
  lerp,
  LightFlashReveal,
  MasterAudioTrack,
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
} from "../engine";
import {
  AmbientParallaxLayer,
  CameraPose,
  LivingCamera2D,
} from "../legacy/LegacyOpenWorld";

// ============================================================================
// VIDEO 02: تزيين الحرام (الربا ← فائدة) — 74.57s (4474 frames @ 60fps)
// Smart Silence-Trimmed Audio (78.414s -> 73.911s, -4.503s dead silence)
// True 2D Open-World Canvas (LivingCamera2D + AmbientParallaxLayer 0.45x)
// + Continuous Alive Zoom Creep (~3.5%/s ZOOM ONLY, ZERO X/Y Hold Drift!)
// + Living Camera Accent Push-Ins every 2-3s + Scene-Integrated Typography.
//
// 2D World Map (tight diagonal/vertical ~1230-1470px spacing -> ZERO void!):
//   S1 (   0,    0): Hero + Golden Mask
//   S2 (1320, -360): Bank Building + Billboard + OTS + Label Tag (UP-RIGHT)
//   S3 (1320, 1280): Vanity Mirror vs Hijab + Hero DoF (VERTICAL DOWN)
//   S4 (2640,  920): Bribe / Tea Cup + OTS Stamp (UP-RIGHT)
//   S5 (3960, 1280): Hero Attention + Case Folder (DOWN-RIGHT)
//   S6 (5280,  640): Dialogue + Money/Hourglass Equation (UP-RIGHT)
//   S7 (6560, 1040): Baba Ghanoush Finale (DOWN-RIGHT)
// ============================================================================
function evalVideo02Camera(t: number): CameraPose {
  // Base pose: Station 1 (0, 0, 1.00)
  let x = 0;
  let y = 0;
  let scale = 1.0;

  const linear = (v: number) => v;
  const glide = (a: number, b: number, nx: number, ny: number, ns: number) => {
    const p = prog(t, a, b, midSmooth);
    if (p > 0) {
      x = lerp(x, nx, p);
      y = lerp(y, ny, p);
      scale = lerp(scale, ns, p);
    }
  };
  // Continuous Alive Zoom Creep: SCALE ONLY (~3.5%/s), ZERO X/Y hold drift!
  const creep = (a: number, b: number, rate = 0.035) => {
    const p = prog(t, a, b, linear);
    if (p > 0) {
      scale += p * (b - a) * rate;
    }
  };

  // --- STATION 1 (0.00 -> 5.98s, worldX=0, worldY=0) ---
  creep(0.0, 1.84); // 1.000 -> 1.064 (zero X/Y drift)
  glide(1.84, 2.26, 0, -45, 1.23); // Accent Push-In on "الحرام"
  glide(2.34, 2.84, 250, 30, 1.08); // Reframe RIGHT to Golden Mask
  creep(2.84, 3.52); // 1.080 -> 1.104 (zero X/Y drift)
  glide(3.52, 4.04, 140, 0, 1.04); // Pull-back Hero + Mask + Behind-Text
  creep(4.04, 5.98); // 1.040 -> 1.108 (zero X/Y drift)

  // --- STATION 2 (5.98 -> 31.84s, worldX=1320, worldY=-360) ---
  glide(5.98, 6.55, 1320, -360, 1.0); // Diagonal UP-RIGHT glide to Bank
  creep(6.55, 10.56); // 1.000 -> 1.140 (zero X/Y drift)
  glide(10.56, 11.1, 1320, -495, 1.4); // Push-In directly onto Billboard
  creep(11.1, 13.28); // 1.400 -> 1.476 (zero X/Y drift)
  glide(13.28, 13.62, 1320, -495, 1.566); // Accent Punch on "ربا!"
  creep(13.62, 15.4, 0.03); // 1.566 -> 1.620 max (zero X/Y drift)
  glide(15.4, 15.95, 1250, -360, 1.02); // Pull-Back for OTS + Stamp
  creep(15.95, 18.6); // 1.020 -> 1.113 (zero X/Y drift)
  glide(18.6, 19.15, 1320, -485, 1.44); // Push-In onto gleaming "فائدة ✨"
  creep(19.15, 21.15); // 1.440 -> 1.510 (zero X/Y drift)
  glide(21.15, 21.7, 1260, -360, 1.08); // Pull-Back for smiling Friend
  creep(21.7, 25.15); // 1.080 -> 1.201 (zero X/Y drift)
  glide(25.15, 25.68, 1320, -455, 1.38); // Re-Push onto "فائدة ✨"
  creep(25.68, 27.32); // 1.380 -> 1.437 (zero X/Y drift)
  glide(27.32, 27.86, 1320, -360, 1.02); // Pull-Back for Label Tag DoF
  creep(27.86, 31.32); // 1.020 -> 1.141 (zero X/Y drift)
  glide(31.32, 31.68, 1320, -360, 1.3); // Accent Push-In on "أبداً!"

  // --- STATION 3 (31.84 -> 42.12s, worldX=1320, worldY=1280) ---
  glide(31.84, 32.4, 1480, 1320, 1.14); // Vertical DOWN glide to Mirror
  creep(32.4, 37.24); // 1.140 -> 1.309 (zero X/Y drift)
  glide(37.24, 37.76, 1160, 1320, 1.2); // Smooth pan LEFT onto Hijab
  creep(37.76, 39.36); // 1.200 -> 1.256 (zero X/Y drift)
  glide(39.36, 39.88, 1320, 1280, 1.02); // Pull-Back for Hero DoF
  creep(39.88, 42.12); // 1.020 -> 1.098 (zero X/Y drift)

  // --- STATION 4 (42.12 -> 52.70s, worldX=2640, worldY=920) ---
  glide(42.12, 42.66, 2640, 920, 1.0); // Diagonal UP-RIGHT glide to Tea
  creep(42.66, 45.5); // 1.000 -> 1.099 (zero X/Y drift)
  glide(45.5, 46.06, 2790, 970, 1.2); // Push-In onto Bribe Tea Cup
  creep(46.06, 51.1); // 1.200 -> 1.376 (zero X/Y drift)
  glide(51.1, 51.62, 2640, 920, 1.02); // Pull-Back for OTS Stamp "رشوة!"
  creep(51.62, 52.7); // 1.020 -> 1.058 (zero X/Y drift)

  // --- STATION 5 (52.70 -> 61.26s, worldX=3960, worldY=1280) ---
  glide(52.7, 53.24, 3960, 1280, 1.0); // Diagonal DOWN-RIGHT glide to Hero
  creep(53.24, 55.26); // 1.000 -> 1.071 (zero X/Y drift)
  glide(55.26, 55.68, 3960, 1280, 1.22); // Accent Push-In on "ننتبه لها!"
  glide(56.26, 56.78, 3960, 1280, 1.12); // Settle on Case Folder DoF
  creep(56.78, 61.26); // 1.120 -> 1.277 (zero X/Y drift)

  // --- STATION 6 (61.26 -> 69.56s, worldX=5280, worldY=640) ---
  glide(61.26, 61.8, 5140, 680, 1.16); // Diagonal UP-RIGHT glide to Friend
  creep(61.8, 62.96); // 1.160 -> 1.201 (zero X/Y drift)
  glide(62.96, 63.48, 5420, 680, 1.14); // Pan RIGHT onto Hero
  creep(63.48, 66.26); // 1.140 -> 1.237 (zero X/Y drift)
  glide(66.26, 66.76, 5280, 640, 1.04); // Center on Money + Hourglass
  creep(66.76, 67.74); // 1.040 -> 1.074 (zero X/Y drift)
  glide(67.74, 68.14, 5280, 640, 1.274); // Dramatic Punch on "= ربا!"
  glide(68.46, 68.8, 5280, 640, 1.18); // Settle for Case Folder Closed
  creep(68.8, 69.56); // 1.180 -> 1.207 (zero X/Y drift)

  // --- STATION 7 (69.56 -> 74.57s, worldX=6560, worldY=1040) ---
  glide(69.56, 70.1, 6560, 1040, 1.02); // Diagonal DOWN-RIGHT Finale glide
  glide(70.28, 70.82, 6640, 1060, 1.16); // Accent Push-In Baba Ghanoush
  creep(70.82, 74.57); // 1.160 -> 1.291 (zero X/Y drift)

  return { x, y, scale };
}

const VIDEO02_SFX: SfxCue[] = [
  { atSec: 1.84, sfx: "cinema_boom", volume: 0.22, durationSec: 0.75 },
  { atSec: 2.34, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 5.98, sfx: "whoosh_deep", volume: 0.23, durationSec: 0.90 },
  { atSec: 10.56, sfx: "air_swipe", volume: 0.18, durationSec: 0.75 },
  { atSec: 13.30, sfx: "cinema_boom", volume: 0.23, durationSec: 0.75 },
  { atSec: 15.40, sfx: "air_swipe", volume: 0.20, durationSec: 0.85 },
  { atSec: 18.58, sfx: "warm_chime", volume: 0.24, durationSec: 1.10 },
  { atSec: 25.15, sfx: "air_swipe", volume: 0.18, durationSec: 0.70 },
  { atSec: 27.32, sfx: "wood_pop", volume: 0.20, durationSec: 0.75 },
  { atSec: 31.32, sfx: "cinema_boom", volume: 0.23, durationSec: 0.75 },
  { atSec: 31.84, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.90 },
  { atSec: 37.24, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 42.12, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.90 },
  { atSec: 45.50, sfx: "air_swipe", volume: 0.18, durationSec: 0.75 },
  { atSec: 51.10, sfx: "cinema_boom", volume: 0.22, durationSec: 0.80 },
  { atSec: 52.70, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.90 },
  { atSec: 56.26, sfx: "wood_pop", volume: 0.20, durationSec: 0.65 },
  { atSec: 58.86, sfx: "iris_organic", volume: 0.22, durationSec: 0.80 },
  { atSec: 61.18, sfx: "iris_organic", volume: 0.22, durationSec: 0.80 },
  { atSec: 61.26, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.90 },
  { atSec: 62.96, sfx: "air_swipe", volume: 0.18, durationSec: 0.70 },
  { atSec: 66.26, sfx: "wood_pop", volume: 0.20, durationSec: 0.65 },
  { atSec: 67.74, sfx: "cinema_boom", volume: 0.24, durationSec: 0.85 },
  { atSec: 68.46, sfx: "wood_pop", volume: 0.20, durationSec: 0.55 },
  { atSec: 69.56, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.90 },
  { atSec: 70.28, sfx: "warm_chime", volume: 0.24, durationSec: 0.90 },
];

export const Video02TazyinAlharam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalVideo02Camera(t);
  const prevCam = evalVideo02Camera(prevT);

  // Smooth Crimson-Espresso dramatic background overlay
  const crimsonOp = Math.max(
    band(t, 15.40, 15.85, 18.32, 18.72), // Shocking Riba billboard + OTS
    band(t, 30.80, 31.18, 31.84, 32.22), // "أبداً!"
    band(t, 37.30, 37.72, 39.38, 39.78), // "متخلّفة.. رجعية!"
    band(t, 51.10, 51.50, 59.36, 59.50), // "في الآخر رشوة!" -> stays crimson through "ما نحكمش على الاسم!" until cream iris finishes on "المسمّى!"
    band(t, 66.76, 67.18, 68.36, 68.74)  // "مال مقابل الزمن = ربا!"
  );

  // Station 5 Cream iris open progress (exact px sync for zero-bleed dual-layer Beat 5C caption)
  const s5CreamOpenStart = 58.86;
  const s5CreamOpenDur = 0.58;
  const s5CreamOpenP = prog(t, s5CreamOpenStart, s5CreamOpenStart + s5CreamOpenDur, midSmooth);
  const s5CreamDone = t >= s5CreamOpenStart + s5CreamOpenDur + 0.02;
  const s5CreamScreenRPx = s5CreamOpenP * 1.55 * (Math.hypot(1080, 1920) / Math.SQRT2);
  const s5CreamLocalRPx = s5CreamScreenRPx / cam.scale;
  const s5CreamCoversText = s5CreamOpenP * 155 >= 78;

  // Clean ~0.54s dark fade after the last spoken word (73.88s)
  const endFade = prog(t, 73.92, 74.46, softOut);

  // Station 2 states
  const s2Ots = band(t, 15.40, 15.95, 18.42, 18.82);
  const s2BillboardInterest = prog(t, 18.72, 18.80, softOut);
  const s2TagDof = prog(t, 27.36, 27.86, midSmooth);
  const s2TagExit = 1 - prog(t, 31.86, 32.22, softOut);
  const s2BankBlur = s2Ots * 4.5 + s2TagDof * 9.0;
  const s2BankScale = lerp(1.0, 0.80, s2Ots) * lerp(1.0, 0.86, s2TagDof);
  const s2BankX = lerp(0, 145, s2Ots);

  // Word-by-word kinetic reveals INSIDE Bank Billboard
  const bbBankOp = prog(t, 10.56, 10.78, softOut);
  const bbOfferOp = prog(t, 11.50, 11.74, softOut);
  const bbRibaP =
    t >= 13.30
      ? spring({
          frame: Math.max(0, frame - Math.round(13.30 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const bbRibaOp = prog(t, 13.28, 13.46, softOut);
  const bbMarketOp = prog(t, 13.86, 14.08, softOut);

  // Station 3 DoF
  const s3Dof = prog(t, 39.38, 39.88, midSmooth);

  // Station 4 OTS
  const s4Ots = prog(t, 51.10, 51.62, midSmooth);

  // Station 5 DoF
  const s5Dof = prog(t, 56.26, 56.76, midSmooth);

  // Station 6 DoF & equation pops
  const s6Dof = prog(t, 66.26, 66.76, midSmooth);
  const s6MoneyP =
    t >= 66.78
      ? spring({
          frame: Math.max(0, frame - Math.round(66.78 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const s6MoneyOp = prog(t, 66.78, 66.92, softOut);
  const s6TimeP =
    t >= 66.98
      ? spring({
          frame: Math.max(0, frame - Math.round(66.98 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const s6TimeOp = prog(t, 66.98, 67.12, softOut);
  const s6RibaP =
    t >= 67.74
      ? spring({
          frame: Math.max(0, frame - Math.round(67.74 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const s6RibaOp = prog(t, 67.74, 67.84, softOut);
  const s6EqExit = 1 - prog(t, 68.38, 68.46, softOut);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      {/* MASTER NORMALIZED AUDIO (TRIMMED 73.911s, -14.0 LUFS, ZERO MUSIC) */}
      <MasterAudioTrack
        src="audio/new_riba_trimmed.wav"
        volume={1.0}
        endAt={4474}
      />

      {/* ORGANIC SFX LAYER */}
      <OrganicSfxLayer cues={VIDEO02_SFX} />

      {/* SMOOTH CRIMSON-ESPRESSO MOOD LAYER */}
      <CrimsonMoodLayer opacity={crimsonOp} />

      {/* 0.45x PARALLAX DEPTH LAYER (FULL 2D WORLD) */}
      <AmbientParallaxLayer
        camX={cam.x}
        camY={cam.y}
        scale={cam.scale}
        worldWidth={9000}
        worldHeight={4000}
      />

      {/* STATION 5B->5C WARM CREAM CIRCULAR IRIS WIPE (58.86s open on "المسمّى!" -> 61.18s close) */}
      <CircularIrisWipe
        mode="open"
        startSec={s5CreamOpenStart}
        durationSec={s5CreamOpenDur}
        zIndex={2}
      >
        <CircularIrisWipe
          mode="close"
          startSec={61.18}
          durationSec={0.58}
          background={CREAM_BG}
          zIndex={2}
        >
          <AbsoluteFill />
        </CircularIrisWipe>
      </CircularIrisWipe>

      {/* TRUE 2D OPEN-WORLD LIVING CAMERA (ZERO VERTICAL DIVIDERS) */}
      <LivingCamera2D
        pose={cam}
        prevPose={prevCam}
        canvasWidth={9000}
        canvasHeight={4000}
      >
        {/* ================================================================ */}
        {/* STATION 1 (0.00 -> 5.98s, worldX=0, worldY=0): HERO + GOLD MASK  */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1480,
            height: 1920,
          }}
        >
          <BehindHeroText
            text="لطيف ظريف"
            subEn="NICE & PLEASANT"
            at={4.16}
            fadeOutAt={5.90}
            top={860}
            size={145}
            opacityMax={0.25}
          />

          {/* Hero centered at x=540, bottom=140 */}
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
            <Img
              src={staticFile("assets/hero_explaining.png")}
              style={{ height: 950, width: "auto" }}
            />
          </div>

          <PopAsset
            src="assets/icon_gold_mask.png"
            at={2.48}
            fadeOutAt={6.20}
            height={420}
            left={865}
            bottom={470}
            rotate={6}
            glow="rgba(245,216,168,0.38)"
            zIndex={15}
          />

          {/* FIX: 1080px centered wrapper so Beat 1 is 100% DEAD CENTER over Hero! */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={555}
              fadeOutAt={2.30}
              enSize={26}
              enTokens={[
                { text: "The first thing", at: 0.0 },
                { text: "done by", at: 0.26 },
                { text: "Satan", at: 0.42, gold: true },
                { text: "to", at: 0.88 },
                { text: "beautify", at: 1.36, gold: true },
                { text: "HARAM", at: 1.84, neg: true },
              ]}
              arLines={[
                [
                  { text: "فأول حاجة", at: 0.0, size: 50 },
                  { text: "عملها", at: 0.26, size: 48 },
                  { text: "الشيطان", at: 0.42, size: 60, gold: true },
                ],
                [
                  { text: "علشان", at: 0.88, size: 48 },
                  { text: "يزيّن", at: 1.36, size: 58, gold: true },
                  { text: "الحرام", at: 1.84, size: 68, neg: true },
                ],
              ]}
            />
          </div>

          <SideEditorialCallout
            side="left"
            offsetX={810}
            top={760}
            at={2.36}
            fadeOutAt={3.50}
            enText="HE CHANGED ITS NAME"
            arWords={[
              { text: "غيّر", at: 2.36, size: 68, gold: true },
              { text: "اسمه", at: 2.90, size: 64 },
            ]}
          />

          <div
            style={{
              position: "absolute",
              left: 140,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={565}
              fadeOutAt={5.95}
              enSize={25}
              enTokens={[
                { text: "and gave it a", at: 3.52 },
                { text: "nice, pleasant", at: 4.20, gold: true },
                { text: "name", at: 3.94 },
                { text: "loved by the soul!", at: 4.86, gold: true },
              ]}
              arLines={[
                [
                  { text: "وجاب له", at: 3.52, size: 48 },
                  { text: "اسم", at: 3.94, size: 50 },
                  { text: "لطيف", at: 4.20, size: 58, gold: true },
                  { text: "ظريف", at: 4.42, size: 58, gold: true },
                ],
                [
                  { text: "تحبّه", at: 4.86, size: 50 },
                  { text: "النفس", at: 5.30, size: 60, gold: true },
                  { text: "كده!", at: 5.64, size: 48 },
                ],
              ]}
            />
          </div>
        </div>

        {/* ================================================================ */}
        {/* STATION 2 (5.98 -> 31.84s, worldX=1320, worldY=-360): BANK       */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 1320,
            top: -360,
            width: 1080,
            height: 1920,
          }}
        >
          {/* Real 2D Bank Building */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 245,
              width: 960,
              height: 933,
              transform: `translateX(calc(-50% + ${s2BankX.toFixed(1)}px)) scale(${s2BankScale.toFixed(3)})`,
              filter: `${s2BankBlur > 0.2 ? `blur(${s2BankBlur.toFixed(1)}px) ` : ""}drop-shadow(0 30px 48px rgba(0,0,0,0.62))`,
              opacity: s2TagExit,
              zIndex: 10,
            }}
          >
            <Img
              src={staticFile("assets/scene_bank_building.png")}
              style={{ width: 960, height: 933, display: "block" }}
            />

            {/* Scene-Integrated micro-EN on Billboard top rim (ZERO redundant Arabic!) */}
            {t >= 10.56 && t <= 15.42 && (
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
                  opacity: 1 - prog(t, 15.22, 15.40, softOut),
                }}
              >
                {[
                  { text: "Such-and-such Bank:", at: 10.56, gold: true },
                  { text: "Highest", at: 11.50 },
                  { text: "RIBA", at: 13.30, gold: true },
                  { text: "in the market!", at: 13.86 },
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

            {/* Word-by-word Arabic printed INSIDE the measured white billboard */}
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

          {/* Smiling friend bottom-left (21.18 -> 25.06s) */}
          <PopAsset
            src="assets/friend_olive_explaining.png"
            at={21.18}
            fadeOutAt={25.06}
            height={760}
            left={25}
            bottom={85}
            zIndex={18}
          />

          {/* DoF Label Tag Sequence (27.36 -> 31.84s, clean exit at 32.22s) */}
          {s2TagDof > 0.02 && s2TagExit > 0.01 && (
            <div style={{ position: "absolute", inset: 0, opacity: s2TagExit }}>
              <BehindHeroText
                text="أبداً!"
                subEn="NEVER!"
                at={31.38}
                fadeOutAt={31.84}
                top={720}
                size={210}
                color={COLORS.crimson}
                opacityMax={0.44}
              />

              <div
                style={{
                  position: "absolute",
                  left: 55,
                  bottom: 145,
                  opacity: s2TagDof,
                  transform: `translateX(${((1 - s2TagDof) * -60).toFixed(1)}px)`,
                  filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.65))",
                  zIndex: 18,
                }}
              >
                <Img
                  src={staticFile("assets/hero_thinking.png")}
                  style={{ height: 880, width: "auto" }}
                />
              </div>

              <div
                style={{
                  position: "absolute",
                  right: 75,
                  bottom: 430,
                  width: 390,
                  height: 666,
                  opacity: s2TagDof,
                  transform: `translateY(${((1 - s2TagDof) * 40).toFixed(1)}px) rotate(${lerp(12, 4, s2TagDof).toFixed(1)}deg)`,
                  filter:
                    "drop-shadow(0 0 32px rgba(245,216,168,0.28)) drop-shadow(0 24px 38px rgba(0,0,0,0.68))",
                  zIndex: 19,
                }}
              >
                <Img
                  src={staticFile("assets/icon_label_tag.png")}
                  style={{ width: 390, height: 666 }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 55,
                    right: 55,
                    top: 255,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 14,
                    transform: "rotate(14deg)",
                    direction: "rtl",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 52,
                      color: COLORS.crimson,
                      textDecoration: "line-through",
                      textDecorationThickness: "5px",
                    }}
                  >
                    ربا
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 34,
                      color: COLORS.bronzeSoft,
                    }}
                  >
                    ↓
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 54,
                      color: COLORS.darkText,
                    }}
                  >
                    فائدة
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Wide Bank Caption (6.68 -> 10.52s) */}
          <ConnectedBilingualBlock
            top={525}
            fadeOutAt={10.52}
            enSize={25}
            enTokens={[
              { text: "Imagine walking down the street", at: 6.68 },
              { text: "and seeing a huge billboard", at: 7.50, gold: true },
              { text: "that says...", at: 9.92 },
            ]}
            arLines={[
              [
                { text: "لو إنت ماشي في الشارع", at: 6.68, size: 48 },
                { text: "فلقيت يافطة كبيرة", at: 7.50, size: 52, gold: true },
              ],
              [{ text: "مكتوب عليها إيه؟", at: 9.92, size: 52 }],
            ]}
          />

          {/* OTS Reaction tight above Billboard (15.42 -> 17.30s) */}
          <ConnectedBilingualBlock
            top={545}
            fadeOutAt={17.30}
            enSize={26}
            enTokens={[
              { text: "That sign is", at: 15.42 },
              { text: "SHOCKING —", at: 15.90, neg: true },
              { text: "nobody would go near it!", at: 16.26 },
            ]}
            arLines={[
              [
                { text: "اليافطة دي", at: 15.42, size: 50 },
                { text: "صادمة!", at: 15.90, size: 60, neg: true },
              ],
              [{ text: "ما تخليش حد يروح!", at: 16.26, size: 50 }],
            ]}
          />

          {/* Gleaming "فائدة" Billboard caption (17.36 -> 21.18s) */}
          <ConnectedBilingualBlock
            top={595}
            fadeOutAt={21.18}
            enSize={23}
            enTokens={[
              { text: "So we simply call", at: 17.36 },
              { text: "RIBA", at: 19.28, neg: true },
              { text: "'INTEREST'!", at: 19.48, gold: true },
            ]}
            arLines={[
              [
                { text: "خلاص ببساطة نسمّي", at: 17.36, size: 42 },
                { text: "الربا", at: 19.28, size: 48, neg: true },
                { text: "فائدة!", at: 19.48, size: 52, gold: true },
              ],
            ]}
          />

          {/* Friend Pull-Back caption centered on x=1260 (21.22 -> 24.56s) */}
          <div
            style={{
              position: "absolute",
              left: -60,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={525}
              fadeOutAt={24.56}
              enSize={23}
              enTokens={[
                { text: "'Interest' is a nice word", at: 21.22, gold: true },
                { text: "everyone loves —", at: 21.86 },
                { text: "who doesn't love to benefit?", at: 22.58 },
              ]}
              arLines={[
                [
                  { text: "وكلمة فائدة كلمة ظريفة", at: 21.22, size: 42, gold: true },
                  { text: "الناس كلها تحبها", at: 21.86, size: 42 },
                ],
                [{ text: "مين ما يحبش يستفيد؟", at: 22.58, size: 48 }],
              ]}
            />
          </div>

          {/* Short bilingual prompt tight right above Billboard rim (24.60 -> 27.32s) */}
          <ConnectedBilingualBlock
            top={605}
            fadeOutAt={27.32}
            enSize={20}
            enTokens={[
              { text: "The sign now reads:", at: 24.60 },
              { text: "Highest INTEREST rate!", at: 26.74, gold: true },
            ]}
            arLines={[
              [{ text: "وتبقى اليافطة مكتوب عليها:", at: 24.60, size: 36 }],
              [
                { text: "أعلى نسبة", at: 26.74, size: 40 },
                { text: "فائدة!", at: 27.02, size: 46, gold: true },
              ],
            ]}
          />

          {/* Label Tag DoF caption (27.40 -> 31.80s) */}
          <ConnectedBilingualBlock
            top={540}
            fadeOutAt={31.80}
            enSize={24}
            enTokens={[
              { text: "When you change the name,", at: 29.10 },
              { text: "did the reality change?", at: 30.52, gold: true },
              { text: "NEVER!", at: 31.38, neg: true },
            ]}
            arLines={[
              [
                { text: "هو مين سمّاه فائدة؟", at: 27.40, size: 44, gold: true },
                { text: "لما تغيّر الاسم..", at: 29.10, size: 44 },
              ],
              [
                { text: "المسمى اتغير؟", at: 30.52, size: 50 },
                { text: "أبداً!", at: 31.38, size: 58, neg: true },
              ],
            ]}
          />
        </div>

        {/* ================================================================ */}
        {/* STATION 3 (31.84 -> 42.12s, worldX=1320, worldY=1280):           */}
        {/* VERTICAL DOWN GLIDE -> MIRROR (R) vs HIJAB (L) + HERO DoF        */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 1320,
            top: 1280,
            width: 1080,
            height: 1920,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter:
                s3Dof > 0.05 ? `blur(${(s3Dof * 9).toFixed(1)}px)` : undefined,
              opacity: lerp(1.0, 0.45, s3Dof),
            }}
          >
            {/* RIGHT: Vanity Mirror (left: 560, top: 760, width: 402, height: 430) */}
            <PopAsset
              src="assets/icon_vanity_mirror.png"
              at={32.34}
              height={430}
              left={560}
              top={760}
              glow="rgba(245,216,168,0.32)"
            />
            {t >= 34.90 && (
              <div
                style={{
                  position: "absolute",
                  left: 560,
                  width: 402,
                  top: 1215,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                  direction: "rtl",
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 50,
                    color: COLORS.gold,
                    opacity: prog(t, 34.90, 35.10, softOut),
                    textShadow: "0 0 24px rgba(245,216,168,0.58)",
                  }}
                >
                  « حرية »
                </span>
                {t >= 36.32 && (
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 50,
                      color: COLORS.gold,
                      opacity: prog(t, 36.32, 36.52, softOut),
                      textShadow: "0 0 24px rgba(245,216,168,0.58)",
                    }}
                  >
                    « تقدّم »
                  </span>
                )}
              </div>
            )}

            {/* LEFT: Hijab (left: 110, top: 760, width: 328, height: 420) */}
            <PopAsset
              src="assets/icon_hijab.png"
              at={37.28}
              height={420}
              left={110}
              top={760}
              glow="rgba(210,52,52,0.30)"
            />
            {t >= 38.14 && (
              <div
                style={{
                  position: "absolute",
                  left: 110,
                  width: 328,
                  top: 1205,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                  direction: "rtl",
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 48,
                    color: COLORS.creamText,
                    backgroundColor: COLORS.crimson,
                    padding: "2px 22px 8px",
                    borderRadius: 12,
                    opacity: prog(t, 38.14, 38.34, softOut),
                    boxShadow: `0 0 22px ${COLORS.crimsonGlow}`,
                  }}
                >
                  متخلّفة
                </span>
                {t >= 38.56 && (
                  <span
                    style={{
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 48,
                      color: COLORS.creamText,
                      backgroundColor: COLORS.crimson,
                      padding: "2px 22px 8px",
                      borderRadius: 12,
                      opacity: prog(t, 38.56, 38.76, softOut),
                      boxShadow: `0 0 22px ${COLORS.crimsonGlow}`,
                    }}
                  >
                    رجعية
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Hero explaining enters left during pull-back DoF (39.38 -> 42.12s) */}
          {s3Dof > 0.02 && (
            <div
              style={{
                position: "absolute",
                left: 70,
                bottom: 165,
                opacity: s3Dof,
                transform: `translateY(${((1 - s3Dof) * 45).toFixed(1)}px)`,
                filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.7))",
                zIndex: 20,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 900, width: "auto" }}
              />
            </div>
          )}

          {/* Scene-Integrated caption centered over Mirror cam target (lx=700) */}
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 0,
              width: 800,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={37.26}
              enSize={22}
              enTokens={[
                { text: "Another tactic:", at: 31.88 },
                { text: "call immodesty", at: 33.64 },
                { text: "'FREEDOM'", at: 34.90, gold: true },
                { text: "& 'PROGRESS'", at: 36.32, gold: true },
              ]}
              arLines={[
                [
                  { text: "من الخطوات: سمّي", at: 31.88, size: 42 },
                  { text: "التبرج والسفور", at: 33.64, size: 46, gold: true },
                ],
                [
                  { text: "حرية..", at: 34.90, size: 50, gold: true },
                  { text: "تقدّم!", at: 36.32, size: 52, gold: true },
                ],
              ]}
            />
          </div>

          {/* Scene-Integrated caption centered over Hijab cam target (lx=380) */}
          <div
            style={{
              position: "absolute",
              left: -20,
              top: 0,
              width: 800,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={39.36}
              enSize={22}
              enTokens={[
                { text: "And whoever does", at: 37.32 },
                { text: "the opposite:", at: 37.82 },
                { text: "'BACKWARD'", at: 38.14, neg: true },
                { text: "& 'REGRESSIVE'!", at: 38.56, neg: true },
              ]}
              arLines={[
                [{ text: "واللي تعمل عكس كده:", at: 37.32, size: 44 }],
                [
                  { text: "متخلّفة", at: 38.14, size: 50, neg: true },
                  { text: "رجعية!", at: 38.56, size: 50, neg: true },
                ],
              ]}
            />
          </div>

          <SideEditorialCallout
            side="right"
            offsetX={70}
            top={650}
            at={39.42}
            fadeOutAt={42.08}
            enText="WHO NAMED IT THAT?"
            arWords={[
              { text: "طب هو", at: 39.42, size: 48 },
              { text: "مين سمّى ده", at: 39.98, size: 54, gold: true },
              { text: "تقدّم وحرية؟", at: 40.50, size: 52 },
              { text: "مين سمّى ده؟", at: 41.04, size: 54, gold: true },
            ]}
          />
        </div>

        {/* ================================================================ */}
        {/* STATION 4 (42.12 -> 52.70s, worldX=2640, worldY=920): BRIBE TEA  */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 2640,
            top: 920,
            width: 1080,
            height: 1920,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter:
                s4Ots > 0.05 ? `blur(${(s4Ots * 5).toFixed(1)}px)` : undefined,
              transform: `translateX(${(s4Ots * 110).toFixed(1)}px) scale(${lerp(1.0, 0.88, s4Ots).toFixed(3)})`,
            }}
          >
            <PopAsset
              src="assets/friend_shrugging.png"
              at={42.62}
              height={820}
              left={45}
              bottom={185}
              zIndex={12}
            />
            <PopAsset
              src="assets/icon_bribe_tea.png"
              at={44.02}
              height={510}
              right={60}
              bottom={440}
              glow="rgba(245,216,168,0.34)"
              zIndex={15}
            />
          </div>

          {s4Ots > 0.02 && (
            <div
              style={{
                position: "absolute",
                right: 110,
                top: 870,
                transform: `rotate(-8deg) scale(${(0.75 + 0.3 * s4Ots).toFixed(3)})`,
                opacity: s4Ots,
                zIndex: 24,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 82,
                  color: COLORS.creamText,
                  backgroundColor: COLORS.crimson,
                  padding: "6px 36px 14px",
                  borderRadius: 18,
                  border: `5px solid ${COLORS.creamText}`,
                  boxShadow: "0 0 40px rgba(210,52,52,0.92)",
                }}
              >
                رشوة!
              </span>
            </div>
          )}

          {/* Wide caption (42.16 -> 45.48s) */}
          <ConnectedBilingualBlock
            top={530}
            fadeOutAt={45.48}
            enSize={24}
            enTokens={[
              { text: "And measure by that:", at: 42.16 },
              { text: "BRIBERY —", at: 43.16, neg: true },
              { text: "in Egypt they call it a", at: 44.02 },
              { text: "'gratuity'!", at: 45.10, gold: true },
            ]}
            arLines={[
              [
                { text: "وقيس على ده:", at: 42.16, size: 46 },
                { text: "الرشوة", at: 43.16, size: 58, neg: true },
              ],
              [
                { text: "عندنا في مصر يسمّوها", at: 44.02, size: 44 },
                { text: "إكرامية!", at: 45.10, size: 54, gold: true },
              ],
            ]}
          />

          {/* Teacup push-in captions centered on lx=690 (45.54 -> 51.12s) */}
          <div
            style={{
              position: "absolute",
              left: 290,
              top: 0,
              width: 800,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={575}
              fadeOutAt={47.80}
              enSize={22}
              enTokens={[
                { text: "They call it", at: 45.54 },
                { text: "'my tea' —", at: 46.26, gold: true },
                { text: "'give me my tea!'", at: 46.94, gold: true },
              ]}
              arLines={[
                [
                  { text: "يسمّوها", at: 45.54, size: 44 },
                  { text: "الشاي بتاعي..", at: 46.26, size: 50, gold: true },
                ],
                [{ text: "إدّيني الشاي بتاعي!", at: 46.94, size: 48, gold: true }],
              ]}
            />

            <ConnectedBilingualBlock
              top={575}
              fadeOutAt={51.12}
              enSize={22}
              enTokens={[
                { text: "Look how nice 'gratuity' sounds —", at: 47.84 },
                { text: "'honor me!'", at: 50.32, gold: true },
              ]}
              arLines={[
                [{ text: "كلمة إكرامية شوف اسمها كويس", at: 47.84, size: 39 }],
                [
                  { text: "يعني", at: 50.14, size: 44 },
                  { text: "أكرمني!", at: 50.32, size: 54, gold: true },
                ],
              ]}
            />
          </div>

          {/* OTS Reaction caption (51.36 -> 52.66s) */}
          <ConnectedBilingualBlock
            top={545}
            fadeOutAt={52.66}
            enSize={27}
            enTokens={[
              { text: "In the end,", at: 51.36 },
              { text: "IT'S STILL BRIBERY!", at: 51.78, neg: true },
            ]}
            arLines={[
              [
                { text: "هي في الآخر", at: 51.36, size: 52 },
                { text: "رشوة!", at: 51.78, size: 68, neg: true },
              ],
            ]}
          />
        </div>

        {/* ================================================================ */}
        {/* STATION 5 (52.70 -> 61.26s, worldX=3960, worldY=1280): FOLDER    */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 3960,
            top: 1280,
            width: 1080,
            height: 1920,
          }}
        >
          <BehindHeroText
            text="انتبه!"
            subEn="PAY ATTENTION"
            at={55.28}
            fadeOutAt={56.24}
            top={760}
            size={185}
            color={COLORS.gold}
            opacityMax={0.22}
          />

          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 175,
              transform: `translateX(-50%) scale(${lerp(1.0, 0.90, s5Dof).toFixed(3)})`,
              filter: `${s5Dof > 0.05 ? `blur(${(s5Dof * 9).toFixed(1)}px) ` : ""}drop-shadow(0 28px 42px rgba(0,0,0,0.62))`,
              opacity: lerp(1.0, 0.42, s5Dof),
              zIndex: 12,
            }}
          >
            <Img
              src={staticFile("assets/hero_neutral.png")}
              style={{ height: 940, width: "auto" }}
            />
          </div>

          <PopAsset
            src="assets/icon_case_folder.png"
            at={56.28}
            height={540}
            center
            bottom={430}
            glow="rgba(245,216,168,0.34)"
            zIndex={20}
          />

          <ConnectedBilingualBlock
            top={545}
            fadeOutAt={56.22}
            enSize={23}
            darkBg={true}
            enTokens={[
              { text: "That's the first trick Satan used —", at: 52.72 },
              { text: "we must", at: 54.52 },
              { text: "watch out for it!", at: 55.48, gold: true },
            ]}
            arLines={[
              [
                { text: "فدي أول حاجة عملها", at: 52.72, size: 44 },
                { text: "الشيطان", at: 54.20, size: 52, gold: true },
              ],
              [
                { text: "وأول حاجة لازم", at: 54.52, size: 44 },
                { text: "ننتبه لها!", at: 55.48, size: 52, gold: true },
              ],
            ]}
          />

          <ConnectedBilingualBlock
            top={555}
            fadeOutAt={58.24}
            enSize={23}
            darkBg={true}
            enTokens={[
              { text: "When we judge something,", at: 56.28 },
              { text: "DON'T judge the NAME!", at: 57.22, neg: true },
            ]}
            arLines={[
              [{ text: "لما نيجي نحكم على حاجة", at: 56.28, size: 42 }],
              [
                { text: "ما نحكمش على", at: 57.22, size: 44 },
                { text: "الاسم!", at: 57.68, size: 54, neg: true, strike: true },
              ],
            ]}
          />

          {/* Dual-layer Beat 5C: zero-bleed inverse-masked crimson text outside -> cream text inside */}
          {!s5CreamCoversText && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 28,
                WebkitMaskImage:
                  t >= s5CreamOpenStart
                    ? `radial-gradient(circle at 50% 50%, transparent ${s5CreamLocalRPx.toFixed(1)}px, black ${(s5CreamLocalRPx + 1).toFixed(1)}px)`
                    : undefined,
                maskImage:
                  t >= s5CreamOpenStart
                    ? `radial-gradient(circle at 50% 50%, transparent ${s5CreamLocalRPx.toFixed(1)}px, black ${(s5CreamLocalRPx + 1).toFixed(1)}px)`
                    : undefined,
                pointerEvents: "none",
              }}
            >
              <ConnectedBilingualBlock
                top={555}
                fadeOutAt={61.22}
                enSize={23}
                darkBg={true}
                enTokens={[
                  { text: "Judge the", at: 58.28 },
                  { text: "REALITY —", at: 59.06, gold: true },
                  { text: "explain what you're doing!", at: 59.48 },
                ]}
                arLines={[
                  [
                    { text: "نحكم على", at: 58.28, size: 46 },
                    { text: "المسمّى!", at: 59.06, size: 56, gold: true },
                  ],
                  [{ text: "اشرح لي اللي إنت بتعمله!", at: 59.48, size: 42 }],
                ]}
              />
            </div>
          )}
          {t >= s5CreamOpenStart && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 29,
                clipPath: s5CreamDone
                  ? undefined
                  : `circle(${s5CreamLocalRPx.toFixed(1)}px at 50% 50%)`,
                pointerEvents: "none",
              }}
            >
              <ConnectedBilingualBlock
                top={555}
                fadeOutAt={61.22}
                enSize={23}
                darkBg={false}
                enTokens={[
                  { text: "Judge the", at: 58.28 },
                  { text: "REALITY —", at: 59.06, gold: true },
                  { text: "explain what you're doing!", at: 59.48 },
                ]}
                arLines={[
                  [
                    { text: "نحكم على", at: 58.28, size: 46 },
                    { text: "المسمّى!", at: 59.06, size: 56, gold: true },
                  ],
                  [{ text: "اشرح لي اللي إنت بتعمله!", at: 59.48, size: 42 }],
                ]}
              />
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* STATION 6 (61.26 -> 69.56s, worldX=5280, worldY=640):            */}
        {/* DIALOGUE PAN + SCENE-INTEGRATED MONEY / HOURGLASS EQUATION       */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 5280,
            top: 640,
            width: 1080,
            height: 1920,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter:
                s6Dof > 0.05 ? `blur(${(s6Dof * 9).toFixed(1)}px)` : undefined,
              opacity: lerp(1.0, 0.35, s6Dof),
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 55,
                bottom: 180,
                filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.62))",
                zIndex: 12,
              }}
            >
              <Img
                src={staticFile("assets/friend_olive_explaining.png")}
                style={{ height: 830, width: "auto" }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                right: 55,
                bottom: 180,
                filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.62))",
                zIndex: 13,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 850, width: "auto" }}
              />
            </div>
          </div>

          <SideEditorialCallout
            side="left"
            offsetX={80}
            top={575}
            at={61.30}
            fadeOutAt={62.95}
            enText="FRIEND SAYS:"
            arWords={[
              { text: "بص أنا هسلّفك", at: 61.30, size: 44 },
              { text: "بس بفائدة!", at: 62.42, size: 50, gold: true },
            ]}
          />

          <SideEditorialCallout
            side="right"
            offsetX={80}
            top={555}
            at={63.00}
            fadeOutAt={66.22}
            enText="EXPLAIN WHAT THAT MEANS:"
            arWords={[
              { text: "مش مهم الاسم..", at: 63.00, size: 42 },
              { text: "اشرح لي", at: 64.20, size: 50, gold: true },
              { text: "يعني إيه بفائدة؟", at: 64.70, size: 44 },
            ]}
          />

          {/* HUGE Money + Hourglass Icon (776x488 -> 668x420 @ left:206..874, top:880..1300) */}
          <PopAsset
            src="assets/icon_money_hourglass.png"
            at={66.28}
            fadeOutAt={68.42}
            height={420}
            center
            bottom={620}
            glow="rgba(210,52,52,0.34)"
            zIndex={22}
          />

          {/* SCENE-INTEGRATED EQUATION DIRECTLY AROUND THE ICON */}
          {t >= 66.74 && s6EqExit > 0.01 && (
            <div style={{ position: "absolute", inset: 0, opacity: s6EqExit, zIndex: 26 }}>
              {/* Above LEFT half (Banknotes center x=413, banknotes top ~1048) */}
              <div
                style={{
                  position: "absolute",
                  left: 413,
                  top: 875,
                  transform: `translateX(-50%) translateY(${((1 - s6MoneyP) * 18).toFixed(1)}px) scale(${(0.86 + 0.14 * s6MoneyP).toFixed(3)})`,
                  opacity: s6MoneyOp,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 22,
                    color: COLORS.gold,
                    letterSpacing: "0.8px",
                    textShadow: "0 3px 10px rgba(0,0,0,0.75)",
                  }}
                >
                  Money
                </span>
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 58,
                    color: COLORS.creamText,
                    lineHeight: 1.08,
                    textShadow: `0 0 26px ${COLORS.goldGlow}, 0 6px 18px rgba(0,0,0,0.72)`,
                    direction: "rtl",
                  }}
                >
                  مال
                </span>
              </div>

              {/* Above RIGHT half (Hourglass center x=754, hourglass top 880) */}
              <div
                style={{
                  position: "absolute",
                  left: 754,
                  top: 740,
                  transform: `translateX(-50%) translateY(${((1 - s6TimeP) * 18).toFixed(1)}px) scale(${(0.86 + 0.14 * s6TimeP).toFixed(3)})`,
                  opacity: s6TimeOp,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 20,
                    color: COLORS.gold,
                    letterSpacing: "0.5px",
                    whiteSpace: "nowrap",
                    textShadow: "0 3px 10px rgba(0,0,0,0.75)",
                  }}
                >
                  in exchange for time
                </span>
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 48,
                    color: COLORS.creamText,
                    lineHeight: 1.1,
                    whiteSpace: "nowrap",
                    textShadow: `0 0 26px ${COLORS.goldGlow}, 0 6px 18px rgba(0,0,0,0.72)`,
                    direction: "rtl",
                  }}
                >
                  مقابل الزمن
                </span>
              </div>

              {/* Directly BELOW icon (top: 1330, centered): = ربا! */}
              <div
                style={{
                  position: "absolute",
                  left: 540,
                  top: 1330,
                  transform: `translateX(-50%) scale(${(0.76 + 0.24 * s6RibaP).toFixed(3)})`,
                  opacity: s6RibaOp,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 76,
                    color: COLORS.creamText,
                    backgroundColor: COLORS.crimson,
                    padding: "2px 42px 12px",
                    borderRadius: 18,
                    boxShadow: `0 0 40px ${COLORS.crimsonGlow}`,
                    lineHeight: 1.05,
                    whiteSpace: "nowrap",
                    direction: "rtl",
                  }}
                >
                  = ربا!
                </span>
                <span
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 24,
                    color: COLORS.gold,
                    letterSpacing: "1.6px",
                    textShadow: "0 3px 12px rgba(0,0,0,0.75)",
                  }}
                >
                  = RIBA!
                </span>
              </div>
            </div>
          )}

          {/* Case Closed snap (68.46 -> 69.56s) */}
          <PopAsset
            src="assets/icon_case_folder.png"
            at={68.46}
            height={460}
            center
            bottom={490}
            glow="rgba(245,216,168,0.40)"
            zIndex={24}
          />

          <ConnectedBilingualBlock
            top={565}
            fadeOutAt={69.52}
            enSize={26}
            enTokens={[{ text: "CASE CLOSED.", at: 68.46, gold: true }]}
            arLines={[[{ text: "بس.. اقفل الملف!", at: 68.46, size: 58, gold: true }]]}
          />
        </div>

        {/* ================================================================ */}
        {/* STATION 7 (69.56 -> 74.57s, worldX=6560, worldY=1040): FINALE    */}
        {/* ================================================================ */}
        <div
          style={{
            position: "absolute",
            left: 6560,
            top: 1040,
            width: 1080,
            height: 1920,
          }}
        >
          <BehindHeroText
            text="بابا غنوج!"
            subEn="CALL IT WHATEVER"
            at={70.50}
            fadeOutAt={73.92}
            top={740}
            size={150}
            opacityMax={0.24}
          />

          <div
            style={{
              position: "absolute",
              left: 65,
              bottom: 170,
              filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.62))",
              zIndex: 14,
            }}
          >
            <Img
              src={staticFile("assets/hero_neutral.png")}
              style={{ height: 910, width: "auto" }}
            />
          </div>

          <PopAsset
            src="assets/icon_baba_ghanoush.png"
            at={70.28}
            height={420}
            right={55}
            bottom={520}
            rotate={-4}
            glow="rgba(245,216,168,0.44)"
            zIndex={18}
          />

          <div
            style={{
              position: "absolute",
              left: 80,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={545}
              fadeOutAt={71.40}
              enSize={23}
              enTokens={[
                { text: "Call it 'interest'...", at: 69.58 },
                { text: "call it BABA GHANOUSH!", at: 70.28, gold: true },
              ]}
              arLines={[
                [{ text: "سمّيه بقى فائدة..", at: 69.58, size: 46 }],
                [
                  { text: "سمّيه", at: 70.28, size: 46 },
                  { text: "بابا غنوج!", at: 70.74, size: 56, gold: true },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={545}
              enSize={23}
              enTokens={[
                { text: "Call it whatever you want —", at: 71.44 },
                { text: "it's still the same!", at: 72.66, gold: true },
              ]}
              arLines={[
                [{ text: "سمّيه زي ما تسمّيه..", at: 71.44, size: 46 }],
                [{ text: "سمّيه اللي تسمّيه!", at: 72.66, size: 54, gold: true }],
              ]}
            />
          </div>
        </div>
      </LivingCamera2D>

      {/* SCREEN-SPACE OVER-THE-SHOULDER HERO (True 1.2x Foreground Parallax!) */}
      <OverTheShoulderHero progress={s2Ots} height={900} fromX={-360} toX={-25} />
      <OverTheShoulderHero
        progress={s4Ots * (1 - prog(t, 52.70, 53.10, softOut))}
        height={880}
        fromX={-340}
        toX={-15}
      />

      {/* LIGHT FLASH REVEAL (0.38s locked warm gold flash at 18.56 -> 18.94s) */}
      <LightFlashReveal startSec={18.56} peakOpacity={0.85} />

      {/* CLEAN ENDING FADE */}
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
