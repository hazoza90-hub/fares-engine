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
  lerp,
  LightFlashReveal,
  MasterAudioTrack,
  midSmooth,
  OrganicSfxLayer,
  OverTheShoulderHero,
  PopAsset,
  prog,
  ProhibitionStamp,
  QuranCard,
  QuranWord,
  SfxCue,
  SideEditorialCallout,
  softOut,
  SPRING_MID,
} from "../engine";
import {
  AmbientParallaxLayer,
  CameraPose,
  LivingCamera3D,
  ParallaxOrb,
} from "../legacy/LegacyOpenWorld";

// ============================================================================
// VIDEO 03: الأعياد شريعة ودين (03_alaayad_sharia)
// 77.00s (4620 frames @ 60fps / 2310 frames @ 30fps, 1080×1920)
// Audio: audio/video03_clean.wav (76.407s, -14.02 LUFS, ZERO music)
//
// Locked Channel Laws:
// - LivingCamera3D (perspective 950px, Optical Z-Dolly, banking, Z-arc, orbit)
// - C0-continuous glide() + zoom-only creep() (~3.5%/s, ZERO X/Y hold drift!)
// - Purposeful Accent Push-Ins every 2–3s
// - Scene-Integrated Typography (40–100px proximity, zero ceiling gap)
// - Borderless Warm Cream QuranCard (ZERO borders, ZERO lines, ZERO pointer)
// - Vertical clearance >= 2050px between vertically adjacent stations
// - Screen-space OverTheShoulderHero + SideEditorialCallout offsetX >= 120
//
// 10-Station 3D Open-World Map:
//   S1   (   0,    0): Calendar Holidays -> Crimson + 🚫 + OTS  (0.00–10.12s)
//   [Cream Iris W1: S2 (0, 0) Mushaf & Law -> S3 (1320, 0) Fitr & Adha  9.92–21.00s]
//   S4   (1320, -400): Office Desk + Coworker Dialogue            (20.88–27.15s)
//   S5   (1320, 1650): Truth vs Falsehood Scales [Δy=+2050px]     (27.15–35.50s)
//   S6   (2640, 1250): Shield of Pride & Sound Creed              (35.50–41.35s)
//   S7   (2640, -800): Crimson Shocked + OTS [Δy=-2050px]         (41.35–52.75s)
//   S8   (3960, -400): Not Attacking Anyone + Mushaf              (52.75–59.44s)
//   [Cream Iris W2: S9A Borderless QuranCard (Al-Ma'idah 17)      59.22–62.66s]
//   S9B  (3960, 1650): Crimson Commentary [Δy=+2050px]            (62.26–65.58s)
//   S10A (5280, 1250): Ember Torch Finale                         (65.58–71.28s)
//   S10B (6600,  850): Strong Rope Finale (UP-RIGHT swoop)        (71.28–77.00s)
// ============================================================================

export const VIDEO03_DURATION_FRAMES = 4620; // 77.0s @ 60fps

const ESPRESSO_WORLD_ORBS: ParallaxOrb[] = [
  { x: 260, y: 420, r: 290, op: 0.08 },
  { x: 960, y: 1280, r: 340, op: 0.07 },
  { x: 1580, y: -120, r: 320, op: 0.09 },
  { x: 1850, y: 1950, r: 340, op: 0.08 },
  { x: 2740, y: 1380, r: 350, op: 0.08 },
  { x: 2880, y: -320, r: 320, op: 0.07 },
  { x: 3980, y: -120, r: 340, op: 0.08 },
  { x: 4320, y: 1920, r: 360, op: 0.07 },
  { x: 5280, y: 1420, r: 340, op: 0.09 },
  { x: 6180, y: 1120, r: 330, op: 0.08 },
  { x: 6860, y: 1040, r: 360, op: 0.08 },
];

const CREAM_WORLD_ORBS: ParallaxOrb[] = [
  { x: 340, y: 520, r: 320, op: 0.09 },
  { x: 920, y: 1420, r: 350, op: 0.08 },
  { x: 1620, y: 560, r: 340, op: 0.09 },
  { x: 2140, y: 1380, r: 320, op: 0.08 },
];

// Exact Surah Al-Ma'idah (5:17) word timestamps from video03_clean_timestamps.json
// Whisper: لقد(59.44-59.82) كافر(59.82-60.22) الذين(60.22-60.58) قالوا(60.58-60.94)
//          ان(60.94-61.08) الله(61.08-61.34) والمسيح(61.34-61.84) المريم(61.84-62.26)
const QURAN_MAIDAH_WORDS: QuranWord[] = [
  { text: "لَقَدْ", startSec: 59.44, endSec: 59.82 },
  { text: "كَفَرَ", startSec: 59.82, endSec: 60.22 },
  { text: "الَّذِينَ", startSec: 60.22, endSec: 60.58 },
  { text: "قَالُوا", startSec: 60.58, endSec: 60.94 },
  { text: "إِنَّ", startSec: 60.94, endSec: 61.08 },
  { text: "اللَّهَ", startSec: 61.08, endSec: 61.34 },
  { text: "هُوَ", startSec: 61.34, endSec: 61.50 },
  { text: "الْمَسِيحُ", startSec: 61.50, endSec: 61.84 },
  { text: "ابْنُ", startSec: 61.84, endSec: 62.02 },
  { text: "مَرْيَمَ", startSec: 62.02, endSec: 62.26 },
];

// ============================================================================
// C0-CONTINUOUS CAMERA HELPERS (glide + zoom-only creep, ZERO X/Y hold drift!)
// ============================================================================
const linear = (v: number) => v;

function makeCamOps(initial: CameraPose, t: number) {
  let { x, y, scale } = initial;
  const glide = (a: number, b: number, nx: number, ny: number, ns: number) => {
    const p = prog(t, a, b, midSmooth);
    if (p > 0) {
      x = lerp(x, nx, p);
      y = lerp(y, ny, p);
      scale = lerp(scale, ns, p);
    }
  };
  // Continuous Alive Zoom Creep: SCALE ONLY (~3.5%/s), ZERO X/Y hold drift!
  const creep = (a: number, b: number, rate = 0.032) => {
    const p = prog(t, a, b, linear);
    if (p > 0) {
      scale += p * (b - a) * rate;
    }
  };
  return { glide, creep, getPose: (): CameraPose => ({ x, y, scale }) };
}

function evalEspressoCamera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);

  // S1 (0, 0): الأعياد شريعة -> Crimson + 🚫 + OTS (0.00 -> 10.12s)
  c.creep(0.0, 3.12, 0.028);
  c.glide(3.12, 3.58, 0, -18, 1.12); // Accent Push-In on "الأعياد شريعة!"
  c.creep(3.58, 5.45, 0.022);
  c.glide(5.45, 6.0, 0, 0, 1.02); // Pull-Back for OTS Crimson reveal
  c.creep(6.0, 7.82, 0.026);
  c.glide(7.82, 8.26, 0, -12, 1.11); // Accent Push-In on Prohibition Stamp "مفيش الكلام ده!"
  c.creep(8.26, 9.95, 0.02);

  // Silently pre-position under Cream Iris W1 (9.92 -> 21.00s) to S4 (1320, -400)
  c.glide(19.6, 20.2, 1320, -400, 1.0);

  // S4 (1320, -400): Workplace Coworker + Office Desk (20.88 -> 27.15s)
  c.creep(20.95, 23.15, 0.024);
  c.glide(23.15, 23.62, 1320, -415, 1.1); // Accent Push-In "مبروك يوم الفطر!"
  c.glide(24.48, 24.96, 1320, -400, 1.02); // Pull-Back for "السنة اللي فاتت"
  c.creep(24.96, 27.1, 0.028);

  // S5 (1320, 1650): Truth vs Falsehood Scales [VERTICAL DOWN +2050px] (27.15 -> 35.50s)
  c.glide(27.15, 27.68, 1320, 1650, 1.0);
  c.creep(27.68, 29.15, 0.026);
  c.glide(29.15, 29.62, 1320, 1638, 1.09); // Push-In "من حقي يقولي! ليه؟"
  c.glide(30.22, 30.72, 1320, 1650, 1.02); // Reframe for BIG Truth Scales reveal
  c.creep(30.72, 32.32, 0.025);
  c.glide(32.32, 32.8, 1320, 1632, 1.13); // Accent Push-In on second-beat Truth Scales!
  c.creep(32.8, 35.48, 0.018);

  // S6 (2640, 1250): Pride & Faith Shield [DIAGONAL UP-RIGHT] (35.50 -> 41.35s)
  c.glide(35.48, 36.02, 2640, 1250, 1.0);
  c.creep(36.02, 37.35, 0.028);
  c.glide(37.35, 37.82, 2640, 1236, 1.11); // Accent Push-In "مش هقولك!"
  c.glide(38.12, 38.62, 2640, 1250, 1.02); // Pull-Back for shield + "عقيدة صحيحة"
  c.creep(38.62, 41.3, 0.028);

  // S7 (2640, -800): Crimson Shocked + OTS [VERTICAL UP -2050px] (41.35 -> 52.75s)
  c.glide(41.32, 41.86, 2640, -800, 1.0);
  c.creep(41.86, 44.48, 0.022);
  c.glide(44.48, 44.96, 2640, -812, 1.1); // Dramatic Push-In "إنت كافر!"
  c.creep(44.96, 47.4, 0.015);
  c.glide(47.4, 47.92, 2640, -800, 1.03); // Pull-Back slightly for "على عقيدة باطلة!"
  c.creep(47.92, 49.62, 0.022);
  c.glide(49.62, 50.12, 2640, -814, 1.11); // Accent Push-In "عقيدتك باطلة!"
  c.creep(50.12, 52.72, 0.016);

  // S8 (3960, -400): Not Attacking Anyone + Mushaf [DIAGONAL DOWN-RIGHT] (52.75 -> 59.44s)
  c.glide(52.72, 53.26, 3960, -400, 1.0);
  c.creep(53.26, 55.45, 0.024);
  c.glide(55.45, 55.92, 3960, -414, 1.12); // Accent Push-In "مش نهاجم حد — لأ!"
  c.glide(56.65, 57.15, 3960, -400, 1.02); // Pull-Back for Mushaf reveal
  c.creep(57.15, 59.35, 0.028);

  // Silently pre-position under Cream QuranCard Iris W2 (59.22 -> 62.66s) to S9B (3960, 1650)
  c.glide(60.6, 61.2, 3960, 1650, 1.0);

  // S9B (3960, 1650): Crimson Dramatic Commentary [VERTICAL DOWN +2050px] (62.26 -> 65.58s)
  c.creep(62.45, 63.6, 0.026);
  c.glide(63.6, 64.08, 3960, 1635, 1.14); // Accent Push-In "أن يُدّعى له الولد!"
  c.creep(64.08, 65.55, 0.022);

  // S10A (5280, 1250): Ember Torch Finale [DIAGONAL UP-RIGHT] (65.58 -> 71.28s)
  c.glide(65.55, 66.08, 5280, 1250, 1.0);
  c.creep(66.08, 68.18, 0.024);
  c.glide(68.18, 68.66, 5280, 1235, 1.12); // Accent Push-In "جذوتك حاضرة!"
  c.glide(69.42, 69.92, 5280, 1245, 1.04); // Pull-Back "وإلا ذهب الدين!"
  c.creep(69.92, 71.25, 0.025);

  // S10B (6600, 850): Strong Rope Finale [DIAGONAL UP-RIGHT SWOOP] (71.28 -> 77.00s)
  c.glide(71.25, 71.82, 6600, 850, 1.0);
  c.creep(71.82, 74.4, 0.022);
  c.glide(74.4, 74.92, 6600, 835, 1.12); // Final Accent Push-In "الاستعصام بالله!"
  c.creep(74.92, 77.0, 0.02);

  return c.getPose();
}

function evalCreamWorld1Camera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);

  // S2 (0, 0): الأعياد شريعة ودين — Mushaf + Hero (9.92 -> 16.55s)
  c.creep(10.0, 12.7, 0.026);
  c.glide(12.7, 13.18, 0, -14, 1.1); // Push-In "ولكل قوم عيد"
  c.creep(13.18, 14.3, 0.02);
  c.glide(14.3, 14.78, 0, -20, 1.14); // Accent Push-In "لكل قوم عيدهم!"
  c.creep(14.78, 16.5, 0.018);

  // S3 (1320, 0): Fitr Crescent (RIGHT) & Adha Sheep (LEFT) (16.55 -> 21.00s)
  c.glide(16.52, 17.06, 1320, 0, 1.0);
  c.creep(17.06, 18.68, 0.022);
  c.glide(18.68, 19.12, 1410, 10, 1.12); // Reframe RIGHT & Push-In on Eid al-Fitr Crescent!
  c.glide(19.38, 19.86, 1280, 10, 1.09); // Smooth pan LEFT & Push-In toward Eid al-Adha Sheep!
  c.creep(19.86, 21.05, 0.018);

  return c.getPose();
}

// ============================================================================
// SUBTLE ORGANIC SFX (0.19 – 0.24, ZERO BACKGROUND MUSIC!)
// ============================================================================
const VIDEO03_SFX: SfxCue[] = [
  { atSec: 0.12, sfx: "wood_pop", volume: 0.20, durationSec: 0.65 },
  { atSec: 3.18, sfx: "warm_chime", volume: 0.20, durationSec: 0.9 },
  { atSec: 5.55, sfx: "air_swipe", volume: 0.20, durationSec: 0.78 },
  { atSec: 7.9, sfx: "cinema_boom", volume: 0.24, durationSec: 0.85 },
  { atSec: 9.92, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 12.75, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 16.52, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.85 },
  { atSec: 18.72, sfx: "wood_pop", volume: 0.21, durationSec: 0.65 },
  { atSec: 19.42, sfx: "wood_pop", volume: 0.21, durationSec: 0.65 },
  { atSec: 20.42, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 23.2, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 27.15, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 30.3, sfx: "cinema_boom", volume: 0.22, durationSec: 0.8 },
  { atSec: 32.35, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 35.48, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 37.4, sfx: "wood_pop", volume: 0.20, durationSec: 0.65 },
  { atSec: 41.32, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 42.2, sfx: "air_swipe", volume: 0.20, durationSec: 0.78 },
  { atSec: 44.58, sfx: "cinema_boom", volume: 0.24, durationSec: 0.85 },
  { atSec: 49.68, sfx: "cinema_boom", volume: 0.21, durationSec: 0.8 },
  { atSec: 52.72, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.9 },
  { atSec: 55.5, sfx: "wood_pop", volume: 0.20, durationSec: 0.65 },
  { atSec: 59.22, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 62.12, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 63.65, sfx: "cinema_boom", volume: 0.22, durationSec: 0.8 },
  { atSec: 65.55, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 68.25, sfx: "warm_chime", volume: 0.21, durationSec: 0.9 },
  { atSec: 71.25, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.95 },
  { atSec: 74.5, sfx: "warm_chime", volume: 0.23, durationSec: 1.0 },
];

// ============================================================================
// MAIN COMPOSITION: VIDEO 03 — الأعياد شريعة ودين
// ============================================================================
export const Video03AlaayadSharia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalEspressoCamera(t);
  const prevCam = evalEspressoCamera(prevT);

  const creamCam = evalCreamWorld1Camera(t);
  const prevCreamCam = evalCreamWorld1Camera(prevT);

  // Smooth Crimson-Espresso dramatic background overlays
  const crimsonOp = Math.max(
    band(t, 5.4, 5.95, 10.05, 10.5), // S1: Prohibition / "مفيش الكلام ده!"
    band(t, 41.45, 42.0, 52.7, 53.3), // S7: "إنت كافر — عقيدتك باطلة!"
    band(t, 62.05, 62.45, 65.45, 66.0) // S9B: "وهذا سبّ لله أن يُدّعى له الولد!"
  );

  // S1 local animators
  const otsS1 = band(t, 5.55, 6.1, 9.85, 10.25);
  const banS1 =
    t >= 7.88
      ? spring({
          frame: Math.max(0, frame - Math.round(7.88 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;

  // S5 Truth Scales reveal & DoF blur on Hero
  const scalesIn = prog(t, 30.25, 30.72, midSmooth);
  const scalesPop =
    t >= 30.28
      ? spring({
          frame: Math.max(0, frame - Math.round(30.28 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const panRightOp = prog(t, 30.62, 30.88, softOut);
  const panLeftOp = prog(t, 31.15, 31.42, softOut);

  // S7 OTS Crimson
  const otsS7 = band(t, 42.2, 42.75, 52.35, 52.85);

  // S10 Torch subtle organic flame pulse (only glow opacity/scale, ZERO random jitter)
  const flamePulse = 0.88 + 0.12 * Math.sin(Math.max(0, t - 65.6) * 5.2);

  // Clean dark fade right after closing reverb tail (audio ends 76.407s)
  const endFade = prog(t, 76.38, 76.96, softOut);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      {/* MASTER NORMALIZED AUDIO (-14.02 LUFS, 76.407s, ZERO MUSIC) */}
      <MasterAudioTrack
        src="audio/video03_clean.wav"
        volume={1.0}
        endAt={VIDEO03_DURATION_FRAMES}
      />

      {/* SUBTLE ORGANIC SFX LAYER (0.19 - 0.24) */}
      <OrganicSfxLayer cues={VIDEO03_SFX} />

      {/* =================================================================== */}
      {/* MAIN CONTINUOUS ESPRESSO 3D OPEN-WORLD                              */}
      {/* =================================================================== */}
      <AbsoluteFill style={{ background: ESPRESSO_BG, zIndex: 5 }}>
        <CrimsonMoodLayer opacity={crimsonOp} zIndex={0} />

        <AmbientParallaxLayer
          camX={cam.x}
          camY={cam.y}
          scale={cam.scale}
          worldWidth={8400}
          worldHeight={4400}
          orbs={ESPRESSO_WORLD_ORBS}
        />

        <LivingCamera3D
          pose={cam}
          prevPose={prevCam}
          canvasWidth={8400}
          canvasHeight={4400}
          zIndex={5}
        >
          {/* ============================================================== */}
          {/* S1 (0, 0): الأعياد شريعة! + CALENDAR + CRIMSON + 🚫 + OTS      */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1080,
              height: 1920,
            }}
          >
            {/* Behind-Hero depth typography */}
            <BehindHeroText
              text="شريعة!"
              subEn="LEGISLATION"
              at={3.1}
              fadeOutAt={5.45}
              top={665}
              size={220}
              opacityMax={0.28}
            />

            {/* Beat 1 caption (scene-integrated close above Hero & Calendar) */}
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={5.3}
              enSize={25}
              enTokens={[
                { text: "Brothers,", at: 0.08 },
                { text: "never forget:", at: 0.88, gold: true },
                { text: "Eids are", at: 3.18 },
                { text: "legislation!", at: 3.88, gold: true },
              ]}
              arLines={[
                [
                  { text: "يا إخوة..", at: 0.08, size: 48 },
                  { text: "اوعى", at: 0.88, size: 50, neg: true },
                  { text: "تنسى:", at: 1.55, size: 50 },
                ],
                [
                  { text: "الأعياد", at: 3.18, size: 58, gold: true },
                  { text: "شريعة!", at: 3.88, size: 64, gold: true },
                ],
              ]}
            />

            {/* Beat 2 right-side editorial callout synced with OTS Hero (safe offsetX=125) */}
            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={485}
              at={5.55}
              fadeOutAt={9.9}
              maxWidth={580}
              enText="NO SUCH THING AS 'MAYBE'!"
              arWords={[
                { text: "مفيش", at: 5.58, size: 48, neg: true },
                { text: "حد يطلع يقولك", at: 5.88, size: 42 },
                { text: "أصل العيد ده ممكن وده..", at: 6.52, size: 42, gold: true },
                { text: "مفيش", at: 7.84, size: 52, neg: true },
                { text: "الكلام ده!", at: 8.48, size: 52, gold: true },
              ]}
            />

            {/* Calendar Holidays icon (recedes right + blurs on OTS, gets stamped 🚫!) */}
            <div
              style={{
                position: "absolute",
                left: lerp(95, 420, otsS1),
                top: lerp(940, 965, otsS1),
                width: 440,
                height: 430,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `translateZ(var(--cam-pop-z, 0px)) scale(${lerp(1.0, 0.9, otsS1).toFixed(3)})`,
                filter: `blur(${(otsS1 * 1.4).toFixed(1)}px) drop-shadow(0 24px 36px rgba(0,0,0,0.62))`,
                zIndex: 16,
              }}
            >
              <Img
                src={staticFile("assets/icon_calendar_holidays.png")}
                style={{ height: 420, width: "auto" }}
              />
              <ProhibitionStamp
                size={410}
                progress={banS1}
                left="50%"
                top="50%"
                variant="outlined"
                zIndex={22}
              />
            </div>

            {/* Hero explaining (fades & shifts smoothly out during OTS entrance) */}
            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: 35,
                opacity: lerp(1, 0, prog(t, 5.45, 5.95, softOut)),
                transform: `translateX(${(otsS1 * 140).toFixed(1)}px)`,
                filter: "drop-shadow(0 28px 38px rgba(0,0,0,0.6))",
                zIndex: 12,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 960, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S4 (1320, -400): OFFICE DESK + COWORKER DIALOGUE               */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 1320,
              top: -400,
              width: 1080,
              height: 1920,
            }}
          >
            {/* Beat 1 Split-side dialogue callouts (safe offsetX=120, ZERO overlap!) */}
            <SideEditorialCallout
              side="left"
              offsetX={120}
              top={480}
              at={20.95}
              fadeOutAt={24.42}
              maxWidth={400}
              enText="COWORKER AT WORK"
              arWords={[
                { text: "كتير من الإخوة", at: 20.95, size: 38 },
                { text: "بيقولك:", at: 21.84, size: 38, gold: true },
                { text: "ليا صاحبي", at: 22.4, size: 42 },
                { text: "في الشغل", at: 22.86, size: 44, gold: true },
              ]}
            />
            <SideEditorialCallout
              side="right"
              offsetX={120}
              top={560}
              at={23.2}
              fadeOutAt={24.42}
              maxWidth={400}
              enText="GREETS ON EID AL-FITR"
              arWords={[
                { text: "بيقولي", at: 23.22, size: 42 },
                { text: "مبروك", at: 23.58, size: 50, gold: true },
                { text: "يوم الفطر!", at: 23.94, size: 46, gold: true },
              ]}
            />

            {/* Beat 2 centered reminder */}
            <ConnectedBilingualBlock
              top={545}
              fadeOutAt={27.0}
              enSize={25}
              enTokens={[
                { text: "I told you this", at: 24.55 },
                { text: "last year —", at: 25.06, gold: true },
                { text: "remember?", at: 26.18, gold: true },
              ]}
              arLines={[
                [
                  { text: "قلت لك الكلام ده", at: 24.52, size: 48 },
                  { text: "السنة اللي فاتت..", at: 25.06, size: 50, gold: true },
                ],
                [{ text: "فاكرين؟", at: 26.18, size: 58, gold: true }],
              ]}
            />

            {/* Coworker (Left) */}
            <div
              style={{
                position: "absolute",
                bottom: 335,
                left: 85,
                filter: "drop-shadow(0 26px 36px rgba(0,0,0,0.58))",
                zIndex: 11,
              }}
            >
              <Img
                src={staticFile("assets/friend_olive_explaining.png")}
                style={{ height: 790, width: "auto" }}
              />
            </div>

            {/* Hero (Right) */}
            <div
              style={{
                position: "absolute",
                bottom: 325,
                right: 75,
                filter: "drop-shadow(0 26px 36px rgba(0,0,0,0.58))",
                zIndex: 11,
              }}
            >
              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{ height: 800, width: "auto" }}
              />
            </div>

            {/* Office Desk centered foreground (anchors workplace setting) */}
            <PopAsset
              src="assets/icon_office_desk.png"
              at={20.92}
              height={460}
              center
              bottom={125}
              glow="rgba(245,216,168,0.16)"
              zIndex={15}
            />
          </div>

          {/* ============================================================== */}
          {/* S5 (1320, 1650): TRUTH VS FALSEHOOD SCALES [Δy=+2050px]        */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 1320,
              top: 1650,
              width: 1080,
              height: 1920,
            }}
          >
            {/* Beat 1 (27.15 -> 30.20s): Hero explaining */}
            <ConnectedBilingualBlock
              top={545}
              fadeOutAt={30.18}
              enSize={23}
              enTokens={[
                { text: 'When he wishes me "Happy Eid al-Fitr"...', at: 27.25 },
                { text: "it's my right!", at: 29.18, gold: true },
                { text: "Why?", at: 30.02, gold: true },
              ]}
              arLines={[
                [
                  { text: "لما يقولي", at: 27.2, size: 44 },
                  { text: "كل سنة وإنت طيب", at: 27.82, size: 46, gold: true },
                  { text: "يوم الفطر..", at: 28.66, size: 44 },
                ],
                [
                  { text: "من حقي يقولي!", at: 29.16, size: 52, gold: true },
                  { text: "ليه؟", at: 30.02, size: 56, gold: true },
                ],
              ]}
            />

            {/* Hero (DoF blurs smoothly back when Truth Scales pop HUGE!) */}
            <div
              style={{
                position: "absolute",
                bottom: 195,
                left: "50%",
                transform: `translateX(-50%) scale(${lerp(1.0, 0.88, scalesIn).toFixed(3)})`,
                opacity: lerp(1.0, 0.24, scalesIn),
                filter: `blur(${(scalesIn * 5.5).toFixed(1)}px) drop-shadow(0 28px 40px rgba(0,0,0,0.6))`,
                zIndex: 8,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 950, width: "auto" }}
              />
            </div>

            {/* Beat 2 (30.28 -> 35.50s): HUGE Truth Scales + Pan Labels */}
            {t >= 30.25 && (
              <>
                {/* Second-beat emphasis caption cleanly under/above scales */}
                <ConnectedBilingualBlock
                  top={515}
                  fadeOutAt={35.38}
                  enSize={23}
                  enTokens={[
                    { text: "Because", at: 32.32 },
                    { text: "I am upon the Truth", at: 32.7, gold: true },
                    { text: "while he is upon falsehood —", at: 33.38 },
                    { text: "right or not?", at: 34.08, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "لأن", at: 32.28, size: 42 },
                      { text: "أنا على الحق", at: 32.7, size: 46, gold: true },
                      { text: "وهو على الباطل..", at: 33.38, size: 44 },
                    ],
                    [
                      { text: "صح", at: 34.08, size: 52, gold: true },
                      { text: "ولا لأ؟", at: 34.35, size: 52, neg: true },
                    ],
                  ]}
                />

                {/* HUGE Truth Scales center container (756×703 matching 768×714) */}
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 840,
                    width: 756,
                    height: 703,
                    transform: `translateX(-50%) translateZ(var(--cam-pop-z, 0px)) scale(${(0.76 + 0.24 * scalesPop).toFixed(3)})`,
                    opacity: scalesIn,
                    zIndex: 18,
                  }}
                >
                  {/* Warm golden glow specifically behind the higher RIGHT pan (Truth!) */}
                  <div
                    style={{
                      position: "absolute",
                      right: 10,
                      top: 250,
                      width: 310,
                      height: 310,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(245,216,168,0.42) 0%, rgba(245,216,168,0) 70%)",
                      opacity: panRightOp,
                    }}
                  />
                  {/* Subtle crimson shadow glow behind lower LEFT pan (Falsehood) */}
                  <div
                    style={{
                      position: "absolute",
                      left: 10,
                      top: 380,
                      width: 300,
                      height: 300,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(210,52,52,0.34) 0%, rgba(210,52,52,0) 70%)",
                      opacity: panLeftOp,
                    }}
                  />

                  <Img
                    src={staticFile("assets/icon_truth_scales.png")}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.68))",
                    }}
                  />

                  {/* RIGHT PAN LABEL (higher glowing pan x~77%, pan bowl y~57% -> soft dark backdrop halo for crisp readability over chains!) */}
                  <div
                    style={{
                      position: "absolute",
                      left: "56%",
                      width: "44%",
                      top: 245,
                      padding: "10px 6px",
                      background:
                        "radial-gradient(ellipse at center, rgba(33,20,13,0.72) 0%, rgba(33,20,13,0) 76%)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      opacity: panRightOp,
                      transform: `translateY(${((1 - panRightOp) * 14).toFixed(1)}px)`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_EN,
                        fontWeight: 700,
                        fontSize: 16,
                        letterSpacing: "1px",
                        color: COLORS.gold,
                        textShadow: "0 3px 10px rgba(0,0,0,0.85)",
                      }}
                    >
                      UPON TRUTH
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_AR,
                        fontWeight: 700,
                        fontSize: 40,
                        color: COLORS.gold,
                        direction: "rtl",
                        textShadow: `0 0 26px ${COLORS.goldGlow}, 0 6px 18px rgba(0,0,0,0.88)`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      أنا على الحق
                    </span>
                  </div>

                  {/* LEFT PAN LABEL (lower shaded pan x~23%, pan bowl y~75% -> label sits cleanly at top: 365px!) */}
                  <div
                    style={{
                      position: "absolute",
                      left: "0%",
                      width: "44%",
                      top: 362,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                      opacity: panLeftOp,
                      transform: `translateY(${((1 - panLeftOp) * 14).toFixed(1)}px)`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_EN,
                        fontWeight: 700,
                        fontSize: 15,
                        letterSpacing: "1px",
                        color: "#FFBABA",
                        textShadow: "0 3px 10px rgba(0,0,0,0.85)",
                      }}
                    >
                      UPON FALSEHOOD
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_AR,
                        fontWeight: 700,
                        fontSize: 34,
                        color: COLORS.creamText,
                        backgroundColor: COLORS.crimson,
                        padding: "3px 18px 8px",
                        borderRadius: 12,
                        boxShadow: `0 0 24px ${COLORS.crimsonGlow}`,
                        direction: "rtl",
                        whiteSpace: "nowrap",
                      }}
                    >
                      وهو على الباطل
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ============================================================== */}
          {/* S6 (2640, 1250): PRIDE & FAITH SHIELD                          */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 2640,
              top: 1250,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="معتزّ!"
              subEn="STAND PROUD"
              at={35.58}
              fadeOutAt={41.2}
              top={665}
              size={225}
              opacityMax={0.26}
            />

            {/* Beat 1 (35.55 -> 38.05s) */}
            <ConnectedBilingualBlock
              top={530}
              fadeOutAt={38.0}
              enSize={22}
              enTokens={[
                { text: "So stand proud:", at: 35.62, gold: true },
                { text: "yes, you can greet me —", at: 36.36 },
                { text: "but I will NOT", at: 37.08, neg: true },
                { text: "greet you back!", at: 37.56 },
              ]}
              arLines={[
                [
                  { text: "فلازم تبقى", at: 35.56, size: 44 },
                  { text: "معتز كده:", at: 35.82, size: 50, gold: true },
                ],
                [
                  { text: "آه إنت تقولي،", at: 36.36, size: 44 },
                  { text: "لكن أنا", at: 37.08, size: 44 },
                  { text: "مش", at: 37.4, size: 48, neg: true },
                  { text: "هقولك!", at: 37.56, size: 46, gold: true },
                ],
              ]}
            />

            {/* Beat 2 (38.10 -> 41.25s) */}
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={41.22}
              enSize={23}
              enTokens={[
                { text: "And tell him gently:", at: 38.12 },
                { text: "because I stand upon", at: 39.38 },
                { text: "sound creed!", at: 39.94, gold: true },
              ]}
              arLines={[
                [{ text: "وأقوله كده بلطف:", at: 38.1, size: 48 }],
                [
                  { text: "أصل أنا على", at: 39.38, size: 48 },
                  { text: "عقيدة صحيحة!", at: 39.94, size: 54, gold: true },
                ],
              ]}
            />

            {/* Shield of Pride glowing beside Hero */}
            <PopAsset
              src="assets/icon_shield_pride.png"
              at={35.6}
              height={540}
              left={90}
              top={870}
              glow="rgba(245,216,168,0.34)"
              zIndex={15}
            />

            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: 45,
                filter: "drop-shadow(0 28px 38px rgba(0,0,0,0.6))",
                zIndex: 14,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 950, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S7 (2640, -800): CRIMSON DRAMATIC CONTRAST [Δy=-2050px]        */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 2640,
              top: -800,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="عقيدة باطلة"
              at={49.55}
              fadeOutAt={52.6}
              top={690}
              size={150}
              color={COLORS.crimson}
              opacityMax={0.28}
            />

            {/* Beat 1 (41.40 -> 44.45s): Before dramatic reveal */}
            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={510}
              at={41.6}
              fadeOutAt={44.45}
              maxWidth={560}
              enText="IN TRUTH, I'M SO SORRY..."
              arWords={[
                { text: "إنما في الحقيقة", at: 41.55, size: 42 },
                { text: "أنا آسف جداً..", at: 42.38, size: 48, gold: true },
                { text: "ما تزعلش مني يعني", at: 42.9, size: 40 },
                { text: "لا مؤاخذة..", at: 43.8, size: 44 },
              ]}
            />

            {/* Beat 2 (44.52 -> 49.55s): Dramatic contrast! */}
            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={555}
              at={44.52}
              fadeOutAt={49.52}
              maxWidth={560}
              enText="FALSE CREED"
              arWords={[
                { text: "إنت كافر —", at: 44.58, size: 58, neg: true },
                { text: "على عقيدة", at: 47.46, size: 50 },
                { text: "باطلة!", at: 48.48, size: 58, gold: true },
              ]}
            />

            {/* Beat 3 (49.62 -> 52.65s): Repeated emphasis */}
            <SideEditorialCallout
              side="right"
              offsetX={125}
              top={565}
              at={49.62}
              fadeOutAt={52.6}
              maxWidth={560}
              enText="YOUR CREED IS FALSE"
              arWords={[
                { text: "عقيدتك باطلة..", at: 49.68, size: 54, gold: true },
                { text: "عقيدة باطلة!", at: 50.68, size: 56, neg: true },
              ]}
            />

            {/* Shocked Friend receding right with DoF blur under OTS Hero */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 205,
                transform: `translateX(calc(-50% + ${(otsS7 * 175).toFixed(1)}px)) scale(${lerp(1.0, 0.85, otsS7).toFixed(3)})`,
                filter: `blur(${(otsS7 * 2.8).toFixed(1)}px) drop-shadow(0 28px 40px rgba(0,0,0,0.64))`,
                zIndex: 12,
              }}
            >
              <Img
                src={staticFile("assets/friend_olive_shocked.png")}
                style={{ height: 870, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S8 (3960, -400): NOT ATTACKING ANYONE + OPEN MUSHAF            */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 3960,
              top: -400,
              width: 1080,
              height: 1920,
            }}
          >
            {/* Beat 1 (52.80 -> 56.60s) */}
            <ConnectedBilingualBlock
              top={535}
              fadeOutAt={56.58}
              enSize={22}
              enTokens={[
                { text: "We said this before —", at: 52.8 },
                { text: "NOT", at: 54.72, neg: true },
                { text: "to attack anyone —", at: 55.0 },
                { text: "NO!", at: 56.04, neg: true },
              ]}
              arLines={[
                [
                  { text: "وإحنا قلنا الكلام ده قبل كده —", at: 52.72, size: 42 },
                ],
                [
                  { text: "مش", at: 54.72, size: 48, neg: true },
                  { text: "عشان نهاجم حد،", at: 55.0, size: 46 },
                  { text: "لأ!", at: 56.04, size: 52, neg: true },
                ],
              ]}
            />

            {/* Beat 2 (56.68 -> 59.35s): Transition into Quran verse */}
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={59.32}
              enSize={23}
              enTokens={[
                { text: "Had Allah cleared them,", at: 56.72 },
                { text: "we would have —", at: 57.74, gold: true },
                { text: "Allah Almighty says:", at: 58.52, gold: true },
              ]}
              arLines={[
                [
                  { text: "لو برّأهم الله", at: 56.72, size: 48 },
                  { text: "لبرّأناهم..", at: 57.74, size: 52, gold: true },
                ],
                [
                  { text: "قال الله عز وجل:", at: 58.52, size: 54, gold: true },
                ],
              ]}
            />

            {/* Open Mushaf glowing on left */}
            <PopAsset
              src="assets/icon_open_mushaf.png"
              at={56.68}
              height={390}
              left={65}
              top={940}
              glow="rgba(245,216,168,0.34)"
              zIndex={14}
            />

            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: lerp(290, 95, prog(t, 56.55, 57.05, midSmooth)),
                filter: "drop-shadow(0 28px 38px rgba(0,0,0,0.6))",
                zIndex: 13,
              }}
            >
              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{ height: 930, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S9B (3960, 1650): CRIMSON COMMENTARY [Δy=+2050px]              */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 3960,
              top: 1650,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="سبّ لله"
              at={62.38}
              fadeOutAt={65.45}
              top={660}
              size={220}
              color={COLORS.crimson}
              opacityMax={0.28}
            />

            <ConnectedBilingualBlock
              top={520}
              fadeOutAt={65.48}
              enSize={26}
              enTokens={[
                { text: "Claiming a son for Allah", at: 63.48, gold: true },
                { text: "is a grave insult", at: 62.42, neg: true },
                { text: "to Him!", at: 62.88 },
              ]}
              arLines={[
                [
                  { text: "وهذا", at: 62.26, size: 50 },
                  { text: "سبّ لله", at: 62.42, size: 60, neg: true },
                ],
                [
                  { text: "أن يُدّعى له", at: 63.48, size: 52 },
                  { text: "الولد!", at: 65.2, size: 60, gold: true },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                bottom: 195,
                left: "50%",
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 28px 40px rgba(0,0,0,0.62))",
                zIndex: 13,
              }}
            >
              <Img
                src={staticFile("assets/hero_thinking.png")}
                style={{ height: 930, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S10A (5280, 1250): EMBER TORCH FINALE                          */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 5280,
              top: 1250,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="جذوتك حاضرة!"
              subEn="KEEP IT IGNITED"
              at={67.7}
              fadeOutAt={71.15}
              top={670}
              size={145}
              opacityMax={0.26}
            />

            <ConnectedBilingualBlock
              top={525}
              fadeOutAt={71.18}
              enSize={22}
              enTokens={[
                { text: "Your faith must stay ignited —", at: 65.86, gold: true },
                { text: "your ember always alive,", at: 68.26, gold: true },
                { text: "else the religion fades!", at: 69.42 },
              ]}
              arLines={[
                [
                  { text: "لازم تتقد بعقيدتك..", at: 65.58, size: 46, gold: true },
                ],
                [
                  { text: "تبقى دايماً", at: 67.74, size: 44 },
                  { text: "جذوتك حاضرة", at: 68.26, size: 48, gold: true },
                  { text: "— وإلا ذهب الدين!", at: 69.4, size: 44, neg: true },
                ],
              ]}
            />

            {/* Animated warm golden flame aura behind Ember Torch */}
            <div
              style={{
                position: "absolute",
                left: 115,
                top: 845,
                width: 340,
                height: 360,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255,180,72,0.48) 0%, rgba(245,140,42,0.18) 45%, rgba(245,216,168,0) 72%)",
                opacity: flamePulse,
                transform: `scale(${(0.95 + 0.08 * flamePulse).toFixed(3)})`,
                zIndex: 11,
              }}
            />

            {/* Ember Torch (tall 238×827) */}
            <PopAsset
              src="assets/icon_ember_torch.png"
              at={65.65}
              height={760}
              left={175}
              bottom={215}
              glow="rgba(255,172,66,0.42)"
              zIndex={15}
            />

            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: 55,
                filter: "drop-shadow(0 28px 38px rgba(0,0,0,0.6))",
                zIndex: 14,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 940, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S10B (6600, 850): STRONG ROPE FINALE (UP-RIGHT SWOOP)          */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 6600,
              top: 850,
              width: 1080,
              height: 1920,
            }}
          >
            <BehindHeroText
              text="الاستعصام بالله"
              at={74.1}
              fadeOutAt={76.85}
              top={665}
              size={132}
              opacityMax={0.28}
            />

            {/* Beat 1 (71.30 -> 72.72s) */}
            <ConnectedBilingualBlock
              top={545}
              fadeOutAt={72.7}
              enSize={26}
              enTokens={[
                { text: "O brothers,", at: 71.28 },
                { text: "this is a time of trials...", at: 71.8, gold: true },
              ]}
              arLines={[
                [
                  { text: "أيها الإخوة", at: 71.28, size: 52 },
                  { text: "هذا زمن فتن..", at: 71.8, size: 56, gold: true },
                ],
              ]}
            />

            {/* Beat 2 (72.76 -> 76.95s) */}
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={76.95}
              enSize={23}
              enTokens={[
                { text: "One needs to hold firmly onto", at: 72.76 },
                { text: "Allah Almighty.", at: 74.5, gold: true },
              ]}
              arLines={[
                [{ text: "يحتاج المرء فيه إلى", at: 72.76, size: 48 }],
                [
                  { text: "الاستعصام بالله", at: 74.5, size: 56, gold: true },
                  { text: "عز وجل.", at: 75.68, size: 52 },
                ],
              ]}
            />

            {/* Strong Rope glowing warmly beside Hero */}
            <PopAsset
              src="assets/icon_strong_rope.png"
              at={71.42}
              height={460}
              left={85}
              top={900}
              glow="rgba(245,216,168,0.34)"
              zIndex={15}
            />

            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: 60,
                filter: "drop-shadow(0 28px 38px rgba(0,0,0,0.6))",
                zIndex: 14,
              }}
            >
              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{ height: 930, width: "auto" }}
              />
            </div>
          </div>
        </LivingCamera3D>

        {/* SCREEN-SPACE OVER-THE-SHOULDER HERO (True Foreground Parallax!) */}
        <OverTheShoulderHero
          progress={otsS1}
          height={960}
          fromX={-520}
          toX={-30}
        />
        <OverTheShoulderHero
          progress={otsS7}
          height={980}
          fromX={-520}
          toX={-30}
        />
      </AbsoluteFill>

      {/* =================================================================== */}
      {/* CREAM IRIS W1 (9.92 -> 21.00s): S2 MUSHAF -> S3 FITR & ADHA         */}
      {/* =================================================================== */}
      {t >= 9.92 && t < 21.05 && (
        <CircularIrisWipe mode="open" startSec={9.92} zIndex={40}>
          <CircularIrisWipe
            mode="close"
            startSec={20.42}
            background={CREAM_BG}
            zIndex={40}
          >
            <AmbientParallaxLayer
              camX={creamCam.x}
              camY={creamCam.y}
              scale={creamCam.scale}
              worldWidth={3000}
              worldHeight={2200}
              orbs={CREAM_WORLD_ORBS}
            />

            <LivingCamera3D
              pose={creamCam}
              prevPose={prevCreamCam}
              canvasWidth={3000}
              canvasHeight={2200}
              zIndex={5}
            >
              {/* S2 (0, 0): الأعياد شريعة ودين — Mushaf + Hero */}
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
                  top={535}
                  fadeOutAt={12.66}
                  darkBg={false}
                  enSize={26}
                  enTokens={[
                    { text: "Eids are", at: 10.12 },
                    { text: "religion & law —", at: 10.82, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "الأعياد", at: 10.12, size: 58, gold: true },
                      { text: "شريعة ودين", at: 10.82, size: 60 },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={525}
                  fadeOutAt={16.45}
                  darkBg={false}
                  enSize={24}
                  enTokens={[
                    { text: "Every nation has its own", at: 12.72 },
                    { text: "Eid —", at: 13.58, gold: true },
                    { text: "their very own Eid!", at: 14.2, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "ولكل قومٍ", at: 12.72, size: 52 },
                      { text: "عيدٌ..", at: 13.58, size: 56, gold: true },
                    ],
                    [
                      { text: "لكل قومٍ", at: 14.2, size: 54 },
                      { text: "عيدهم!", at: 15.7, size: 60, gold: true },
                    ],
                  ]}
                />

                <PopAsset
                  src="assets/icon_open_mushaf.png"
                  at={10.18}
                  height={400}
                  left={85}
                  top={890}
                  glow="rgba(154,91,34,0.22)"
                  zIndex={15}
                />

                <div
                  style={{
                    position: "absolute",
                    bottom: 205,
                    right: 65,
                    filter: "drop-shadow(0 24px 30px rgba(42,25,16,0.28))",
                    zIndex: 13,
                  }}
                >
                  <Img
                    src={staticFile("assets/hero_neutral.png")}
                    style={{ height: 920, width: "auto" }}
                  />
                </div>
              </div>

              {/* S3 (1320, 0): Fitr Crescent (RIGHT) & Adha Sheep (LEFT) */}
              <div
                style={{
                  position: "absolute",
                  left: 1320,
                  top: 0,
                  width: 1080,
                  height: 1920,
                }}
              >
                <ConnectedBilingualBlock
                  top={525}
                  fadeOutAt={18.55}
                  darkBg={false}
                  enSize={25}
                  enTokens={[
                    { text: "And this is our Eid,", at: 16.78 },
                    { text: "people of Islam —", at: 17.9, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "وهذا عيدنا", at: 16.78, size: 56, gold: true },
                      { text: "أهل الإسلام", at: 17.9, size: 56 },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={515}
                  fadeOutAt={20.9}
                  darkBg={false}
                  enSize={24}
                  enTokens={[
                    { text: "We ONLY have", at: 18.6 },
                    { text: "Eid al-Fitr...", at: 18.72, gold: true },
                    { text: "and Eid al-Adha!", at: 19.4, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "ما عندناش إلا", at: 18.6, size: 48 },
                      { text: "الفطر...", at: 18.78, size: 56, gold: true },
                      { text: "والأضحى!", at: 19.4, size: 56, gold: true },
                    ],
                  ]}
                />

                {/* Eid al-Fitr Crescent — pops HUGE on RIGHT */}
                <PopAsset
                  src="assets/icon_eid_fitr_crescent.png"
                  at={18.68}
                  height={440}
                  right={85}
                  top={845}
                  glow="rgba(154,91,34,0.28)"
                  zIndex={16}
                />
                {t >= 18.78 && (
                  <div
                    style={{
                      position: "absolute",
                      right: 85,
                      width: 405,
                      top: 1305,
                      textAlign: "center",
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 48,
                      color: COLORS.bronzeActive,
                      direction: "rtl",
                      opacity: prog(t, 18.78, 18.96, softOut),
                      transform: "translateZ(var(--cam-text-z, 0px))",
                    }}
                  >
                    عيد الفطر
                  </div>
                )}

                {/* Eid al-Adha Sheep — pops HUGE on LEFT */}
                <PopAsset
                  src="assets/icon_eid_adha_sheep.png"
                  at={19.38}
                  height={455}
                  left={85}
                  top={835}
                  glow="rgba(154,91,34,0.24)"
                  zIndex={16}
                />
                {t >= 19.46 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 85,
                      width: 367,
                      top: 1305,
                      textAlign: "center",
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 48,
                      color: COLORS.bronzeActive,
                      direction: "rtl",
                      opacity: prog(t, 19.46, 19.64, softOut),
                      transform: "translateZ(var(--cam-text-z, 0px))",
                    }}
                  >
                    عيد الأضحى
                  </div>
                )}
              </div>
            </LivingCamera3D>
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* =================================================================== */}
      {/* CREAM IRIS W2 (59.22 -> 62.70s): BORDERLESS QURAN CARD (Al-Ma'idah) */}
      {/* ZERO BORDERS, ZERO LINES, ZERO HAND POINTER!                        */}
      {/* =================================================================== */}
      {t >= 59.22 && t < 62.74 && (
        <CircularIrisWipe mode="open" startSec={59.22} zIndex={50}>
          <CircularIrisWipe
            mode="close"
            startSec={62.12}
            background={CREAM_BG}
            zIndex={50}
          >
            <QuranCard
              surahLabel="سورة المائدة • آية ١٧"
              words={QURAN_MAIDAH_WORDS}
              translationEn="“They have certainly disbelieved who say that Allah is Christ, the son of Mary.”"
              startSec={59.22}
              endSec={62.74}
              fontSize={68}
              zIndex={10}
            />
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* Subtle warm light flash on dramatic S7 contrast entry */}
      <LightFlashReveal startSec={44.52} peakOpacity={0.35} />

      {/* Clean dark fade right after closing reverb tail */}
      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.darkFade,
            opacity: endFade,
            zIndex: 95,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
