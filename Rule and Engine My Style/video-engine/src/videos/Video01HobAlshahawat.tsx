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
  HorizontalInfoCards,
  InfoCardItem,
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
  LivingCamera2D,
  LivingCamera3D,
  ParallaxOrb,
} from "../legacy/LegacyOpenWorld";

// ============================================================================
// VIDEO 01: حب الشهوات — زُيِّنَ لِلنَّاسِ حُبُّ الشَّهَوَاتِ
// 113.07s (6784 frames @ 60fps, 1080×1920)
// Audio: hob_alshahawat_trimmed.wav (112.401s, -14.00 LUFS, ZERO music)
// Opening Quran Ayah (0.00 -> 4.855s) 100% UNTOUCHED (no silenceremove).
//
// True 2D Open-World Canvas (LivingCamera2D + AmbientParallaxLayer 0.45x)
// + C0-continuous glide() + zoom-only creep() (~3.5%/s, ZERO X/Y hold drift!)
// + Living Camera Accent Push-Ins every 2-3s + Scene-Integrated Typography.
//
// Tight 2D Espresso World Map (~1358px diagonal, 2050px vertical -> ZERO peek!):
//   S1A (    0,    0): Separated Man & Woman -> Real Lisan al-Arab
//   S1B ( 1320, -400): Shocked Friend + Crimson + OTS (UP-RIGHT)
//   S1C ( 1320, 1650): Cafe Sitting + Live Steam (VERTICAL DOWN)
//   S1D ( 2640, 1250): Hero + Arabic Dictionary + Red X (UP-RIGHT)
//   S1E ( 2640, -800): Shaky Tower (VERTICAL UP)
//   S1F ( 3960, -400): Glowing Open Mushaf (DOWN-RIGHT)
//   S1G ( 3960, 1650): Equation نساء ≠ ستات + OTS (VERTICAL DOWN)
//   S1H ( 5280, 1250): Hero Ask + ThoughtBubble (UP-RIGHT)
//   [Cream Iris W2 Rulings: 35.02 -> 38.70s]
//   S3A ( 5280, 3300): Ban Collage + ProhibitionStamp + OTS (VERTICAL DOWN)
//   S3B ( 6600, 2900): Sarcastic Clap + Light Flash (UP-RIGHT)
//   S3C ( 6600,  850): Hero Thinking + Question Cloud (VERTICAL UP)
//   S3D ( 7920, 1250): Friend Shrug + Mushaf Cloud + OTS (DOWN-RIGHT)
//   S3E ( 7920, 3300): Hero Split-Clause + DoF Erase Rulings (VERTICAL DOWN)
//   [Cream Iris W3F Tafsir / Ibn Kathir + 3 Scholar Cards: 60.80 -> 67.92s]
//   S3G ( 9240, 2900): AI Laptop + Real ChatGPT & Claude Logos (UP-RIGHT)
//   [Cream Iris W4 Open-World 2D: Quran Circle -> Tafsir -> awtadcourses.com]
//   S5A ( 9240,  850): Hero Reassure + DoF Climax (VERTICAL UP)
//   S5B (10560, 1250): Father & Kids + Dress/Thobe/Controller (DOWN-RIGHT)
//   S5C (10560, 3300): Friend Shrug Punchline (VERTICAL DOWN)
//   S5D (11880, 2900): Hero "سلام." Finale (UP-RIGHT)
// ============================================================================

export const VIDEO01_DURATION_FRAMES = 6784; // Math.ceil((112.400792 + 0.65) * 60)

// Full-span parallax orbs covering our entire 2D Espresso world
const ESPRESSO_WORLD_ORBS: ParallaxOrb[] = [
  { x: 260, y: 420, r: 290, op: 0.08 },
  { x: 960, y: 1280, r: 340, op: 0.07 },
  { x: 1580, y: 140, r: 320, op: 0.09 },
  { x: 1850, y: 1950, r: 310, op: 0.07 },
  { x: 2740, y: 1380, r: 350, op: 0.08 },
  { x: 2880, y: -320, r: 310, op: 0.07 },
  { x: 3980, y: 80, r: 340, op: 0.08 },
  { x: 4320, y: 1920, r: 360, op: 0.07 },
  { x: 5280, y: 1420, r: 330, op: 0.08 },
  { x: 5540, y: 3340, r: 340, op: 0.07 },
  { x: 6620, y: 2920, r: 360, op: 0.08 },
  { x: 6880, y: 1080, r: 320, op: 0.07 },
  { x: 7940, y: 1480, r: 350, op: 0.08 },
  { x: 8220, y: 3320, r: 340, op: 0.07 },
  { x: 9320, y: 2860, r: 360, op: 0.08 },
  { x: 9540, y: 1040, r: 330, op: 0.07 },
  { x: 10580, y: 1560, r: 350, op: 0.08 },
  { x: 10840, y: 3440, r: 330, op: 0.07 },
  { x: 11960, y: 2920, r: 350, op: 0.08 },
];

const CREAM_WORLD_ORBS: ParallaxOrb[] = [
  { x: 320, y: 520, r: 320, op: 0.09 },
  { x: 920, y: 1420, r: 350, op: 0.08 },
  { x: 360, y: 2660, r: 340, op: 0.09 },
  { x: 1680, y: 2580, r: 360, op: 0.08 },
  { x: 2200, y: 1420, r: 320, op: 0.07 },
];

const QURAN_WORDS: QuranWord[] = [
  { text: "زُيِّنَ", startSec: 0.0, endSec: 0.7 },
  { text: "لِلنَّاسِ", startSec: 0.7, endSec: 1.38 },
  { text: "حُبُّ", startSec: 1.38, endSec: 1.78 },
  { text: "الشَّهَوَاتِ", startSec: 1.78, endSec: 2.22 },
  { text: "مِنَ", startSec: 2.22, endSec: 2.36 },
  { text: "النِّسَاءِ", startSec: 2.36, endSec: 2.96 },
  { text: "وَالْبَنِينَ", startSec: 2.96, endSec: 3.58 },
  { text: "وَالْقَنَاطِيرِ", startSec: 3.58, endSec: 4.22 },
  { text: "الْمُقَنْطَرَةِ", startSec: 4.22, endSec: 4.84 },
];

const SCHOLAR_CARDS: InfoCardItem[] = [
  {
    titleAr: "الإمام الطبري",
    titleEn: "Imam al-Tabari",
    meta: "310 AH",
    bodyAr: "جامع البيان في تأويل آي القرآن باللسان العربي المبين",
    footerEn: "CLASSICAL TAFSIR TRADITION",
  },
  {
    titleAr: "الإمام ابن كثير",
    titleEn: "Imam Ibn Kathir",
    meta: "774 AH",
    bodyAr: "تفسير القرآن بالقرآن والسنة وأقوال السلف الصالح",
    footerEn: "CLASSICAL TAFSIR TRADITION",
  },
  {
    titleAr: "الإمام القرطبي",
    titleEn: "Imam al-Qurtubi",
    meta: "671 AH",
    bodyAr: "الجامع لأحكام القرآن واستنباط الدلالات الشرعية واللغوية",
    footerEn: "CLASSICAL TAFSIR TRADITION",
  },
];

// ============================================================================
// C0-CONTINUOUS CAMERA HELPERS (glide + zoom-only creep, ZERO X/Y hold drift)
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
  const creep = (a: number, b: number, rate = 0.035) => {
    const p = prog(t, a, b, linear);
    if (p > 0) {
      scale += p * (b - a) * rate;
    }
  };
  return { glide, creep, getPose: (): CameraPose => ({ x, y, scale }) };
}

function evalEspressoCamera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);

  // S1A (0, 0): Separated Man & Woman -> Real Lisan al-Arab (4.78 -> 9.45s)
  c.creep(4.8, 6.75, 0.025);
  c.glide(6.75, 7.22, 0, -20, 1.12); // Accent Push-In on "رجالة وستات؟"
  c.glide(7.9, 8.42, 130, 0, 1.02); // Reframe RIGHT as Lisan al-Arab enters
  c.creep(8.42, 9.45, 0.025);

  // S1B (1320, -400): Shocked Friend -> Crimson + OTS (9.45 -> 15.00s)
  c.glide(9.45, 9.98, 1320, -400, 1.0); // Diagonal UP-RIGHT
  c.creep(9.98, 12.15, 0.025);
  c.glide(12.15, 12.6, 1320, -415, 1.14); // Accent Push-In on "ست وست؟!"
  c.glide(13.12, 13.66, 1320, -400, 1.02); // Pull-Back for OTS
  c.creep(13.66, 15.0, 0.025);

  // S1C (1320, 1650): Cafe Sitting + Steam (15.00 -> 19.45s)
  c.glide(15.0, 15.54, 1320, 1650, 1.0); // Vertical DOWN (2050px clearance!)
  c.creep(15.54, 17.85, 0.025);
  c.glide(17.85, 18.3, 1320, 1635, 1.14); // Accent Push-In "بيشرحلي الآية دي!"
  c.creep(18.3, 19.45, 0.025);

  // S1D (2640, 1250): Hero + Arabic Dictionary + Red X (19.45 -> 22.30s)
  c.glide(19.45, 19.98, 2640, 1250, 1.0); // Diagonal UP-RIGHT
  c.creep(19.98, 21.25, 0.025);
  c.glide(21.25, 21.66, 2640, 1250, 1.12); // Accent Push-In centered (no hero/text clip!)
  c.creep(21.66, 22.3, 0.02);

  // S1E (2640, -800): Shaky Tower (22.30 -> 25.15s)
  c.glide(22.3, 22.84, 2640, -800, 1.0); // Vertical UP (2050px clearance!)
  c.creep(22.84, 23.85, 0.025);
  c.glide(23.85, 24.3, 2640, -815, 1.12); // Accent Push-In "هو بنى إيه!" (no EN clip!)
  c.creep(24.3, 25.15, 0.02);

  // S1F (3960, -400): Glowing Open Mushaf (25.15 -> 28.60s)
  c.glide(25.15, 25.68, 3960, -400, 1.0); // Diagonal DOWN-RIGHT
  c.creep(25.68, 26.85, 0.025);
  c.glide(26.85, 27.32, 3960, -415, 1.14); // Accent Push-In on glowing Mushaf
  c.creep(27.32, 28.6, 0.025);

  // S1G (3960, 1650): Equation نساء ≠ ستات + OTS (28.60 -> 33.45s)
  c.glide(28.6, 29.14, 3960, 1650, 1.0); // Vertical DOWN (2050px clearance!)
  c.creep(29.14, 29.85, 0.025);
  c.glide(29.85, 30.28, 3960, 1635, 1.14); // Accent Push-In on "≠"
  c.glide(31.26, 31.8, 3960, 1650, 1.02); // Pull-Back for OTS
  c.creep(31.8, 33.45, 0.025);

  // S1H (5280, 1250): Hero Ask + ThoughtBubble (33.45 -> 35.60s)
  c.glide(33.45, 33.98, 5280, 1250, 1.0); // Diagonal UP-RIGHT
  c.creep(33.98, 35.6, 0.025);

  // S3A (5280, 3300): Ban Collage + OTS (38.12 -> 40.95s, hidden under Cream W2 iris)
  c.glide(37.6, 38.05, 5280, 3300, 1.0);
  c.creep(38.12, 39.4, 0.025);
  c.glide(39.4, 39.82, 5280, 3285, 1.14); // Accent Push-In on Prohibition Stamp
  c.glide(39.88, 40.42, 5280, 3300, 1.02); // Pull-Back for OTS
  c.creep(40.42, 40.95, 0.025);

  // S3B (6600, 2900): Sarcastic Clap + Flash (40.95 -> 45.15s)
  c.glide(40.95, 41.48, 6600, 2900, 1.02); // Diagonal UP-RIGHT
  c.creep(41.48, 42.9, 0.025);
  c.glide(42.9, 43.36, 6600, 2885, 1.16); // Accent Push-In "سقّف يا ابني!"
  c.creep(43.36, 45.15, 0.025);

  // S3C (6600, 850): Hero Thinking + Question Cloud (45.15 -> 53.05s)
  c.glide(45.15, 45.68, 6600, 850, 1.0); // Vertical UP (2050px clearance!)
  c.creep(45.68, 49.95, 0.022);
  c.glide(49.95, 50.45, 6600, 840, 1.08); // Gentle Accent Push-In "إلا مع الشخص ده"
  c.glide(51.8, 52.28, 6600, 835, 1.11); // Clean Push keeping Hero & Bubble unclipped!
  c.creep(52.28, 53.05, 0.02);

  // S3D (7920, 1250): Friend Shrug + Cloud + OTS (53.05 -> 58.20s)
  c.glide(53.05, 53.58, 7920, 1250, 1.0); // Diagonal DOWN-RIGHT
  c.creep(53.58, 54.9, 0.025);
  c.glide(54.9, 55.38, 7940, 1235, 1.14); // Push onto Mushaf ThoughtBubble
  c.glide(56.02, 56.56, 7920, 1250, 1.02); // Pull-Back for OTS Crimson
  c.creep(56.56, 58.2, 0.025);

  // S3E (7920, 3300): Hero Split-Clause + DoF Erase Rulings (58.20 -> 61.38s)
  c.glide(58.2, 58.74, 7920, 3300, 1.0); // Vertical DOWN (2050px clearance!)
  c.creep(58.74, 59.8, 0.025);
  c.glide(59.8, 60.22, 7920, 3285, 1.16); // Dramatic Punch "إزاي ألغي الأحكام!"
  c.creep(60.22, 61.38, 0.02);

  // S3G (9240, 2900): AI Laptop + ChatGPT & Claude (67.34 -> 72.40s, hidden under Cream W3F iris)
  c.glide(66.8, 67.25, 9240, 2900, 1.0);
  c.creep(67.34, 68.75, 0.025);
  c.glide(68.75, 69.25, 9240, 2880, 1.1); // Reframe for ChatGPT + Claude reveal
  c.creep(69.25, 70.35, 0.02);
  c.glide(70.35, 70.82, 9240, 2880, 1.14); // Accent Push-In "يسرشوا على المعلومات زيك!"
  c.creep(70.82, 72.4, 0.02);

  // S5A (9240, 850): Hero Reassure + DoF Climax (92.18 -> 99.85s, hidden under Cream W4 iris)
  c.glide(91.6, 92.05, 9240, 850, 1.0);
  c.creep(92.18, 94.75, 0.025);
  c.glide(94.75, 95.18, 9240, 840, 1.16); // DoF Climax Push-In
  c.glide(96.32, 96.82, 9240, 850, 1.04); // Pull-Back for reassurance line
  c.creep(96.82, 99.85, 0.025);

  // S5B (10560, 1250): Father & Kids + Free Icons (99.85 -> 109.65s)
  c.glide(99.85, 100.38, 10560, 1250, 1.0); // Diagonal DOWN-RIGHT
  c.creep(100.38, 104.55, 0.022);
  c.glide(104.55, 105.0, 10560, 1225, 1.08); // Slight Lift for 3 gift icons
  c.creep(105.0, 106.55, 0.02);
  c.glide(106.55, 107.02, 10560, 1250, 1.02); // Pull-Back for father + all gifts
  c.creep(107.02, 109.65, 0.022);

  // S5C (10560, 3300): Friend Shrug Punchline (109.65 -> 111.68s)
  c.glide(109.65, 110.18, 10560, 3300, 1.0); // Vertical DOWN (2050px clearance!)
  c.creep(110.18, 110.75, 0.025);
  c.glide(110.75, 111.18, 10560, 3290, 1.08); // Clean punch keeping Friend & Bubble unclipped!
  c.creep(111.18, 111.68, 0.02);

  // S5D (11880, 2900): Hero "سلام." Finale (111.68 -> 113.07s)
  c.glide(111.68, 112.16, 11880, 2900, 1.04); // Diagonal UP-RIGHT Finale
  c.creep(112.16, 113.07, 0.025);

  return c.getPose();
}

function evalCreamTafsirCamera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);
  c.creep(60.8, 62.4);
  c.glide(62.4, 62.9, 10, -25, 1.14); // Accent Push-In "المفسرين دول"
  c.creep(62.9, 65.05);
  c.glide(65.05, 65.58, 0, 0, 1.02); // Pull-Back for 3 Horizontal Scholar Cards
  c.creep(65.58, 67.92, 0.028);
  return c.getPose();
}

function evalCreamWorld4Camera(t: number): CameraPose {
  const c = makeCamOps({ x: 0, y: 0, scale: 1.0 }, t);
  // 4A (0, 0): Quran Circle (71.82 -> 77.25s)
  c.creep(71.82, 74.95, 0.025);
  c.glide(74.95, 75.42, 0, 20, 1.12); // Accent Push-In "التدبر والتفسير"
  c.creep(75.42, 77.25, 0.022);

  // 4B (0, 2050): Vertical DOWN -> Scholar + Tafsir Page (77.25 -> 86.10s, 2050px clearance!)
  c.glide(77.25, 77.78, 0, 2050, 1.0);
  c.creep(77.78, 81.65, 0.022);
  c.glide(81.65, 82.12, 0, 2035, 1.12); // Accent Push-In "عشان محدش يتخيل"
  c.creep(82.12, 86.1, 0.02);

  // 4C (1400, 2050): Horizontal RIGHT -> WhatsApp + awtadcourses.com + Hero (86.10 -> 92.76s)
  c.glide(86.1, 86.64, 1400, 2050, 1.0);
  c.creep(86.64, 88.8, 0.022);
  c.glide(88.8, 89.3, 1400, 2035, 1.1); // Clean Push keeping 2-line awtadcourses.com caption unclipped!
  c.creep(89.3, 92.76, 0.015);
  return c.getPose();
}

// ============================================================================
// SUBTLE ORGANIC SFX (0.18 -> 0.24, ZERO BACKGROUND MUSIC!)
// ============================================================================
const VIDEO01_SFX: SfxCue[] = [
  { atSec: 4.78, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 7.9, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 9.45, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 13.12, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 15.0, sfx: "whoosh_deep", volume: 0.2, durationSec: 0.9 },
  { atSec: 19.45, sfx: "whoosh_deep", volume: 0.2, durationSec: 0.9 },
  { atSec: 21.35, sfx: "cinema_boom", volume: 0.22, durationSec: 0.75 },
  { atSec: 22.3, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.9 },
  { atSec: 25.15, sfx: "air_swipe", volume: 0.19, durationSec: 0.8 },
  { atSec: 28.6, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 31.26, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 33.45, sfx: "whoosh_deep", volume: 0.2, durationSec: 0.85 },
  { atSec: 35.02, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 38.12, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 39.42, sfx: "cinema_boom", volume: 0.24, durationSec: 0.8 },
  { atSec: 40.95, sfx: "warm_chime", volume: 0.21, durationSec: 0.9 },
  { atSec: 45.15, sfx: "whoosh_deep", volume: 0.2, durationSec: 0.85 },
  { atSec: 53.05, sfx: "whoosh_deep", volume: 0.22, durationSec: 0.9 },
  { atSec: 54.97, sfx: "wood_pop", volume: 0.19, durationSec: 0.6 },
  { atSec: 56.02, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 57.5, sfx: "wood_pop", volume: 0.21, durationSec: 0.6 },
  { atSec: 58.2, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.85 },
  { atSec: 59.85, sfx: "cinema_boom", volume: 0.23, durationSec: 0.8 },
  { atSec: 60.8, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 65.12, sfx: "air_swipe", volume: 0.19, durationSec: 0.75 },
  { atSec: 67.34, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 69.08, sfx: "wood_pop", volume: 0.21, durationSec: 0.6 },
  { atSec: 70.0, sfx: "wood_pop", volume: 0.21, durationSec: 0.6 },
  { atSec: 71.82, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 77.25, sfx: "air_swipe", volume: 0.19, durationSec: 0.8 },
  { atSec: 86.1, sfx: "air_swipe", volume: 0.19, durationSec: 0.8 },
  { atSec: 92.18, sfx: "iris_organic", volume: 0.24, durationSec: 0.85 },
  { atSec: 94.85, sfx: "cinema_boom", volume: 0.22, durationSec: 0.8 },
  { atSec: 99.85, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.9 },
  { atSec: 104.64, sfx: "wood_pop", volume: 0.19, durationSec: 0.6 },
  { atSec: 105.18, sfx: "wood_pop", volume: 0.19, durationSec: 0.6 },
  { atSec: 105.9, sfx: "wood_pop", volume: 0.19, durationSec: 0.6 },
  { atSec: 109.65, sfx: "whoosh_deep", volume: 0.21, durationSec: 0.85 },
  { atSec: 111.68, sfx: "whoosh_deep", volume: 0.2, durationSec: 0.8 },
  { atSec: 112.04, sfx: "warm_chime", volume: 0.22, durationSec: 0.9 },
];

// ============================================================================
// LOCAL HELPERS (Cartoon ThoughtBubble + Official Transparent WhatsApp Mark)
// ============================================================================
const ThoughtBubble: React.FC<{
  appearAt: number;
  children: React.ReactNode;
  width?: number;
  height?: number;
  tailSide?: "left" | "right";
}> = ({ appearAt, children, width = 235, height = 175, tailSide = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < appearAt) return null;

  const dot1 = spring({
    frame: Math.max(0, frame - Math.round(appearAt * fps)),
    fps,
    config: SPRING_MID,
  });
  const dot2 = spring({
    frame: Math.max(0, frame - Math.round((appearAt + 0.08) * fps)),
    fps,
    config: SPRING_MID,
  });
  const cloud = spring({
    frame: Math.max(0, frame - Math.round((appearAt + 0.15) * fps)),
    fps,
    config: SPRING_MID,
  });

  return (
    <div style={{ position: "relative", width: width + 45, height: height + 75 }}>
      <div
        style={{
          position: "absolute",
          left: tailSide === "left" ? 14 : undefined,
          right: tailSide === "right" ? 14 : undefined,
          bottom: 10,
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: COLORS.creamText,
          border: "4px solid #1C120C",
          boxShadow: "0 6px 14px rgba(0,0,0,0.4)",
          transform: `scale(${dot1.toFixed(3)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: tailSide === "left" ? 42 : undefined,
          right: tailSide === "right" ? 42 : undefined,
          bottom: 40,
          width: 34,
          height: 34,
          borderRadius: "50%",
          background: COLORS.creamText,
          border: "4px solid #1C120C",
          boxShadow: "0 6px 14px rgba(0,0,0,0.4)",
          transform: `scale(${dot2.toFixed(3)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: tailSide === "left" ? 0 : undefined,
          left: tailSide === "right" ? 0 : undefined,
          top: 0,
          width,
          height,
          transform: `scale(${cloud.toFixed(3)})`,
          transformOrigin: tailSide === "left" ? "bottom left" : "bottom right",
          filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.48))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px 24px",
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox="0 0 230 175"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0 }}
        >
          <path
            d="M52,148 C26,148 10,130 12,108 C14,90 26,77 42,74 C40,48 60,24 88,24 C104,24 118,31 126,42 C136,24 158,18 178,28 C196,37 204,56 198,74 C214,80 222,96 218,114 C214,134 196,148 174,148 Z"
            fill="#FAF5EE"
            stroke="#1C120C"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </svg>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const WhatsAppMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 128 128">
    <path
      d="M64 10C34.2 10 10 34.2 10 64c0 9.9 2.7 19.5 7.8 27.9L10 118l26.9-7.6C45 115.2 54.4 118 64 118c29.8 0 54-24.2 54-54S93.8 10 64 10z"
      fill="#25D366"
    />
    <path
      d="M92.8 78.6c-1.5-.8-9-4.4-10.4-4.9-1.4-.5-2.4-.8-3.4.8-1 1.5-3.9 4.9-4.8 5.9-.9 1-1.8 1.1-3.3.4-1.5-.8-6.4-2.4-12.2-7.5-4.5-4-7.6-9-8.5-10.5-.9-1.5-.1-2.3.7-3.1.7-.7 1.5-1.8 2.3-2.7.8-.9 1-1.5 1.5-2.5.5-1 .3-1.9-.1-2.7-.4-.8-3.4-8.2-4.7-11.2-1.2-2.9-2.5-2.5-3.4-2.6h-2.9c-1 0-2.7.4-4.1 1.9-1.4 1.5-5.3 5.2-5.3 12.7s5.5 14.7 6.2 15.7c.8 1 10.7 16.4 26 23 3.6 1.6 6.5 2.5 8.7 3.2 3.7 1.2 7 1 9.6.6 2.9-.4 9-3.7 10.3-7.2 1.3-3.5 1.3-6.6.9-7.2-.4-.7-1.4-1.1-2.9-1.9z"
      fill="#FAF5EE"
    />
  </svg>
);

// ============================================================================
// MAIN COMPOSITION: VIDEO 01 — حب الشهوات
// ============================================================================
export const Video01HobAlshahawat: React.FC<{ mode3D?: boolean }> = ({
  mode3D = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const WorldCam = mode3D ? LivingCamera3D : LivingCamera2D;
  const t = frame / fps;
  const prevT = Math.max(0, t - 1 / fps);

  const cam = evalEspressoCamera(t);
  const prevCam = evalEspressoCamera(prevT);

  const creamTafsirCam = evalCreamTafsirCamera(t);
  const prevCreamTafsirCam = evalCreamTafsirCamera(prevT);

  const creamW4Cam = evalCreamWorld4Camera(t);
  const prevCreamW4Cam = evalCreamWorld4Camera(prevT);

  // Smooth Crimson-Espresso dramatic background overlay on shock / negation beats
  const crimsonOp = Math.max(
    band(t, 9.65, 10.2, 14.9, 15.45), // Shocked Friend + OTS "مش يعني ستات!"
    band(t, 38.2, 38.65, 40.95, 41.38), // Ban Collage Hijab/Inheritance/Divorce + 🚫 + OTS
    band(t, 56.05, 56.55, 58.15, 58.65) // "بس مش يعني ستات!" OTS
  );

  // Local beat animators
  const lexIn = prog(t, 7.9, 8.45, midSmooth);
  const ots1B = band(t, 13.12, 13.67, 14.9, 15.4);
  const dictXPop =
    t >= 21.35
      ? spring({
          frame: Math.max(0, frame - Math.round(21.35 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const towerTilt = Math.sin((t - 22.35) * 3.1) * 3.2;
  const eqPop =
    t >= 29.0
      ? spring({
          frame: Math.max(0, frame - Math.round(29.0 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const ots1G = band(t, 31.26, 31.81, 33.4, 33.9);

  // S3A/3B/3D/3E beats
  const ban3APop =
    t >= 39.42
      ? spring({
          frame: Math.max(0, frame - Math.round(39.42 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const ots3A = band(t, 39.88, 40.43, 40.95, 41.38);
  const clapBeat =
    t >= 41.15 && t <= 45.2 ? Math.abs(Math.sin((t - 41.15) * 6.5)) : 0;
  const ots3D = band(t, 56.02, 56.57, 58.15, 58.65);
  const exclaim3D =
    t >= 57.5
      ? spring({
          frame: Math.max(0, frame - Math.round(57.5 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const dof3E = prog(t, 59.82, 60.3, midSmooth);
  const rulings3EDrop =
    t >= 59.85
      ? spring({
          frame: Math.max(0, frame - Math.round(59.85 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const ban3EPop =
    t >= 60.15
      ? spring({
          frame: Math.max(0, frame - Math.round(60.15 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;

  // W3F Cream Tafsir + 3 Horizontal Scholar Cards
  const page3FPop =
    t >= 61.0
      ? spring({
          frame: Math.max(0, frame - Math.round(61.0 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const cards3FDof = prog(t, 65.12, 65.6, midSmooth);
  const cardIdx =
    prog(t, 65.8, 66.35, midSmooth) + prog(t, 66.5, 67.05, midSmooth);

  // S3G AI Laptop + ChatGPT & Claude
  const laptop3GPop =
    t >= 67.5
      ? spring({
          frame: Math.max(0, frame - Math.round(67.5 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const gpt3GPop =
    t >= 69.08
      ? spring({
          frame: Math.max(0, frame - Math.round(69.08 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;
  const claude3GPop =
    t >= 70.0
      ? spring({
          frame: Math.max(0, frame - Math.round(70.0 * fps)),
          fps,
          config: SPRING_MID,
        })
      : 0;

  // S5A DoF Climax
  const dof5A =
    prog(t, 94.82, 95.3, midSmooth) * (1 - prog(t, 96.26, 96.72, midSmooth));

  // Smooth dark fade after trimmed "سلام." (ends ~112.35s)
  const endFade = prog(t, 112.52, 113.04, softOut);

  return (
    <AbsoluteFill style={{ background: ESPRESSO_BG, overflow: "hidden" }}>
      {/* MASTER NORMALIZED AUDIO (-14.00 LUFS, 112.401s, AYAH UNTOUCHED, ZERO MUSIC) */}
      <MasterAudioTrack
        src="audio/hob_alshahawat_trimmed.wav"
        volume={1.0}
        endAt={VIDEO01_DURATION_FRAMES}
      />

      {/* SUBTLE ORGANIC SFX LAYER (0.19 - 0.24) */}
      <OrganicSfxLayer cues={VIDEO01_SFX} />

      {/* =================================================================== */}
      {/* 0.00 -> 5.40s: BORDERLESS WARM CREAM QURAN CARD (ZERO POINTER!)     */}
      {/* =================================================================== */}
      <QuranCard
        surahLabel="سورة آل عمران • آية ١٤"
        words={QURAN_WORDS}
        translationEn="“Beautified for people is the love of that which they desire — of women and sons, heaped-up sums of gold and silver...”"
        startSec={0.0}
        endSec={5.4}
        fontSize={70}
        zIndex={10}
      />

      {/* =================================================================== */}
      {/* MAIN CONTINUOUS ESPRESSO 2D OPEN-WORLD (CircularIrisWipe at 4.78s)  */}
      {/* =================================================================== */}
      <CircularIrisWipe
        startSec={4.78}
        mode="open"
        background={ESPRESSO_BG}
        zIndex={15}
      >
        <CrimsonMoodLayer opacity={crimsonOp} zIndex={0} />

        <AmbientParallaxLayer
          camX={cam.x}
          camY={cam.y}
          scale={cam.scale}
          worldWidth={13600}
          worldHeight={5800}
          orbs={ESPRESSO_WORLD_ORBS}
        />

        <WorldCam
          pose={cam}
          prevPose={prevCam}
          canvasWidth={13600}
          canvasHeight={5800}
          zIndex={5}
        >
          {/* ============================================================== */}
          {/* S1A (0, 0): SEPARATED MAN & WOMAN + REAL LISAN AL-ARAB         */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1320,
              height: 1920,
            }}
          >
            {/* Scene-integrated caption right above Man & Woman */}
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
                top={560}
                fadeOutAt={7.78}
                enSize={24}
                enTokens={[
                  { text: "How is it beautified", at: 4.98 },
                  { text: "for ALL people —", at: 5.75, gold: true },
                  { text: "men & women?", at: 6.86, gold: true },
                ]}
                arLines={[
                  [
                    { text: "إزاي زُيّن", at: 4.98, size: 48 },
                    { text: "للناس،", at: 5.52, size: 52, gold: true },
                    { text: "كل الناس", at: 6.06, size: 52, gold: true },
                  ],
                  [
                    { text: "رجالة", at: 6.86, size: 56, gold: true },
                    { text: "وستات؟", at: 7.34, size: 56, gold: true },
                  ],
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                left: 130,
                top: 0,
                width: 1080,
                height: 1920,
              }}
            >
              <ConnectedBilingualBlock
                top={545}
                fadeOutAt={9.3}
                enSize={25}
                enTokens={[
                  { text: "The love of", at: 8.0 },
                  { text: "desires", at: 8.4, gold: true },
                  { text: "from women?!", at: 8.85, gold: true },
                ]}
                arLines={[
                  [
                    { text: "حب", at: 8.0, size: 50 },
                    { text: "الشهوات", at: 8.4, size: 58, gold: true },
                    { text: "من", at: 8.8, size: 50 },
                    { text: "النساء؟!", at: 8.94, size: 60, gold: true },
                  ],
                ]}
              />
            </div>

            {/* Independent separated Man & Woman receding smoothly left */}
            <div
              style={{
                position: "absolute",
                left: lerp(290, 95, lexIn),
                bottom: 245,
                transform: `scale(${lerp(1.0, 0.8, lexIn).toFixed(3)})`,
                transformOrigin: "bottom center",
                opacity: lerp(1, 0.72, lexIn),
                filter: "drop-shadow(0 24px 34px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/sep_man.png")}
                style={{ height: 830, width: "auto" }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: lerp(555, 300, lexIn),
                bottom: 255,
                transform: `scale(${lerp(1.0, 0.8, lexIn).toFixed(3)})`,
                transformOrigin: "bottom center",
                opacity: lerp(1, 0.72, lexIn),
                filter: "drop-shadow(0 24px 34px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/sep_woman.png")}
                style={{ height: 790, width: "auto" }}
              />
            </div>

            {/* Real Classical Arabic Lexicon Page (Lisan al-Arab: الشهوات) */}
            {t >= 7.85 && (
              <div
                style={{
                  position: "absolute",
                  left: lerp(1040, 625, lexIn),
                  top: 760,
                  opacity: prog(t, 7.85, 8.22, softOut),
                  transform: `rotate(1.8deg) scale(${lerp(0.88, 1.0, lexIn).toFixed(3)})`,
                  filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.62))",
                  zIndex: 18,
                }}
              >
                <Img
                  src={staticFile("assets/page_arabic_lexicon.png")}
                  style={{ height: 670, width: "auto", borderRadius: 8 }}
                />
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* S1B (1320, -400): SHOCKED FRIEND -> CRIMSON + OTS HERO         */}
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
            <ConnectedBilingualBlock
              top={565}
              fadeOutAt={12.96}
              enSize={25}
              enTokens={[
                { text: "Astaghfirullah!", at: 9.75, gold: true },
                { text: "Does it mean", at: 11.2 },
                { text: "two women?!", at: 12.2, neg: true },
              ]}
              arLines={[
                [{ text: "أستغفر الله العظيم!", at: 9.75, size: 52, gold: true }],
                [
                  { text: "يعني ينفع", at: 11.2, size: 48 },
                  { text: "ست وست؟!", at: 12.25, size: 58, neg: true },
                ],
              ]}
            />

            <SideEditorialCallout
              side="right"
              offsetX={120}
              top={660}
              at={13.2}
              fadeOutAt={14.82}
              maxWidth={540}
              enText='NO! "NISAA" IS NOT WOMEN!'
              arWords={[
                { text: "لأ! النساء", at: 13.3, size: 56, gold: true },
                { text: "مش", at: 13.95, size: 56, neg: true },
                { text: "يعني ستات!", at: 14.4, size: 54 },
              ]}
            />

            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 220,
                transform: `translateX(calc(-50% + ${(ots1B * 185).toFixed(1)}px)) scale(${lerp(1.0, 0.84, ots1B).toFixed(3)})`,
                filter: `blur(${(ots1B * 3.0).toFixed(1)}px) drop-shadow(0 26px 38px rgba(0,0,0,0.6))`,
              }}
            >
              <Img
                src={staticFile("assets/friend_olive_shocked.png")}
                style={{ height: 870, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1C (1320, 1650): CAFE SITTING + LIVE STEAM + MUSHAF GLOW      */}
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
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={17.8}
              enSize={24}
              enTokens={[
                { text: "These were the words of a", at: 15.25 },
                { text: "sitting friend —", at: 16.05, gold: true },
                { text: "a real Muslim man...", at: 16.95, gold: true },
              ]}
              arLines={[
                [
                  { text: "ده كلام", at: 15.2, size: 48 },
                  { text: "حد كان قاعد معايا،", at: 15.65, size: 50, gold: true },
                ],
                [{ text: "مسلم موحّد", at: 17.05, size: 54, gold: true }],
              ]}
            />

            <ConnectedBilingualBlock
              top={595}
              fadeOutAt={19.28}
              enSize={26}
              enTokens={[
                { text: "explaining", at: 18.02 },
                { text: "this verse to me!", at: 18.42, gold: true },
              ]}
              arLines={[
                [
                  { text: "بيشرحلي", at: 18.02, size: 52 },
                  { text: "الآية دي!", at: 18.42, size: 58, gold: true },
                ],
              ]}
            />

            {/* Subtle Mushaf glow behind Cafe */}
            <div
              style={{
                position: "absolute",
                top: 760,
                left: "50%",
                transform: "translateX(-50%)",
                opacity: 0.34,
                filter: "blur(2px)",
              }}
            >
              <Img
                src={staticFile("assets/icon_open_mushaf.png")}
                style={{ height: 340, width: "auto" }}
              />
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 265,
                left: "50%",
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 28px 40px rgba(0,0,0,0.62))",
              }}
            >
              {[0, 1].map((cup) => {
                const cyc = (Math.max(0, t - 15.0) * 0.65 + cup * 0.5) % 1;
                return (
                  <div
                    key={cup}
                    style={{
                      position: "absolute",
                      top: 280 - cyc * 90,
                      left: cup === 0 ? 380 : 520,
                      width: 24,
                      height: 55,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(244,238,228,0.48) 0%, rgba(244,238,228,0) 75%)",
                      opacity: Math.sin(cyc * Math.PI) * 0.78,
                    }}
                  />
                );
              })}
              <Img
                src={staticFile("assets/scene_sitting_cafe.png")}
                style={{ height: 740, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1D (2640, 1250): HERO + ARABIC DICTIONARY + RED X             */}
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
              <ConnectedBilingualBlock
                top={550}
                fadeOutAt={22.14}
                enSize={20}
                enTokens={[
                { text: "The problem", at: 19.64 },
                { text: "is NOT", at: 20.15, neg: true },
                {
                  text: "just an interpretation with ZERO Arabic basis...",
                  at: 20.55,
                  gold: true,
                },
              ]}
              arLines={[
                [
                  { text: "المشكلة", at: 19.64, size: 46 },
                  { text: "مش", at: 20.15, size: 48, neg: true },
                  { text: "مجرد تفسير", at: 20.55, size: 46 },
                ],
                [
                  {
                    text: "ملوش أي أساس في اللغة العربية...",
                    at: 20.95,
                    size: 42,
                    gold: true,
                  },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                top: 960,
                left: 120,
                width: 360,
                height: 390,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Img
                src={staticFile("assets/icon_arabic_dict.png")}
                style={{
                  height: 370,
                  filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.58))",
                }}
              />
              {t >= 21.35 && (
                <svg
                  width="230"
                  height="230"
                  viewBox="0 0 120 120"
                  style={{
                    position: "absolute",
                    transform: `scale(${lerp(1.6, 1.0, dictXPop).toFixed(3)})`,
                    filter: "drop-shadow(0 0 18px rgba(210,52,52,0.75))",
                  }}
                >
                  <line
                    x1="22"
                    y1="22"
                    x2="98"
                    y2="98"
                    stroke="#1C130E"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <line
                    x1="98"
                    y1="22"
                    x2="22"
                    y2="98"
                    stroke="#1C130E"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <line
                    x1="22"
                    y1="22"
                    x2="98"
                    y2="98"
                    stroke={COLORS.crimson}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <line
                    x1="98"
                    y1="22"
                    x2="22"
                    y2="98"
                    stroke={COLORS.crimson}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 205,
                right: 45,
                filter: "drop-shadow(0 28px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 960, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1E (2640, -800): SHAKY TOWER (VERTICAL UP GLIDE)              */}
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
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={25.0}
              enSize={21}
              enTokens={[
                { text: "The problem is: can you imagine what he", at: 22.36 },
                { text: "BUILT", at: 23.9, gold: true },
                { text: "on this interpretation?!", at: 24.45 },
              ]}
              arLines={[
                [{ text: "المشكلة هل إنت متخيل", at: 22.36, size: 46 }],
                [
                  { text: "هو بنى إيه بقى", at: 23.75, size: 52, gold: true },
                  { text: "ع التفسير ده؟!", at: 24.45, size: 48 },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                bottom: 240,
                left: "50%",
                transformOrigin: "bottom center",
                transform: `translateX(-50%) rotate(${towerTilt.toFixed(2)}deg)`,
                filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.6))",
              }}
            >
              <Img
                src={staticFile("assets/scene_shaky_tower.png")}
                style={{ height: 860, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1F (3960, -400): GLOWING OPEN MUSHAF                          */}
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
            <ConnectedBilingualBlock
              top={575}
              fadeOutAt={28.44}
              enSize={23}
              enTokens={[
                { text: "Since surely in the", at: 25.3 },
                { text: "Quran,", at: 26.6, gold: true },
                { text: "God is NOT", at: 26.95, neg: true },
                { text: "making immorality lawful...", at: 27.6 },
              ]}
              arLines={[
                [
                  { text: "إن بما إن أكيد في", at: 25.3, size: 44 },
                  { text: "القرآن", at: 26.6, size: 52, gold: true },
                ],
                [
                  { text: "ربنا", at: 26.92, size: 46 },
                  { text: "مش", at: 27.2, size: 48, neg: true },
                  { text: "بيقولنا إن الشذوذ حلال...", at: 27.45, size: 42 },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                top: 840,
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 580,
                  height: 580,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(245,216,168,0.24) 0%, rgba(245,216,168,0) 70%)",
                }}
              />
              <Img
                src={staticFile("assets/icon_open_mushaf.png")}
                style={{
                  height: 500,
                  filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.58))",
                }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1G (3960, 1650): EQUATION "نساء ≠ ستات" + FRIEND + OTS        */}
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
            <ConnectedBilingualBlock
              top={515}
              fadeOutAt={30.82}
              enSize={24}
              enTokens={[
                { text: 'Then surely "Nisaa"', at: 28.72, gold: true },
                { text: "does NOT", at: 29.58, neg: true },
                { text: "mean women!", at: 30.15 },
              ]}
              arLines={[
                [
                  { text: "يبقى أكيد نساء", at: 28.72, size: 48, gold: true },
                  { text: "مش", at: 29.58, size: 48, neg: true },
                  { text: "يعني ستات!", at: 30.0, size: 48 },
                ],
              ]}
            />

            <SideEditorialCallout
              side="right"
              offsetX={115}
              top={510}
              at={31.02}
              fadeOutAt={33.32}
              maxWidth={600}
              enText='ANY "NISAA" IN QURAN ≠ WOMEN'
              arWords={[
                { text: "وبناءً عليه", at: 31.05, size: 42 },
                { text: "أي كلمة نساء", at: 31.65, size: 46, gold: true },
                { text: "في القرآن", at: 32.3, size: 44, gold: true },
                { text: "مش", at: 32.85, size: 46, neg: true },
                { text: "يعني ستات!", at: 33.1, size: 44 },
              ]}
            />

            {/* Scene-integrated visual equation right above Friend */}
            <div
              style={{
                position: "absolute",
                top: 725,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 28,
                direction: "rtl",
                transform: `translateX(${(ots1G * 145).toFixed(1)}px) scale(${(eqPop * (1 - ots1G * 0.14)).toFixed(3)})`,
                filter:
                  ots1G > 0.05
                    ? `blur(${(ots1G * 2.5).toFixed(1)}px)`
                    : undefined,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 78,
                  color: COLORS.gold,
                  textShadow: "0 0 28px rgba(245,216,168,0.65)",
                }}
              >
                نساء
              </span>
              <span
                style={{
                  fontFamily: FONT_EN,
                  fontWeight: 700,
                  fontSize: 74,
                  color: COLORS.creamText,
                  backgroundColor: COLORS.crimson,
                  padding: "2px 24px 8px",
                  borderRadius: 20,
                  boxShadow: "0 0 32px rgba(210,52,52,0.8)",
                }}
              >
                ≠
              </span>
              <span
                style={{
                  fontFamily: FONT_AR,
                  fontWeight: 700,
                  fontSize: 78,
                  color: COLORS.creamText,
                }}
              >
                ستات
              </span>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 200,
                left: "50%",
                transform: `translateX(calc(-50% + ${(ots1G * 180).toFixed(1)}px)) scale(${lerp(1.0, 0.84, ots1G).toFixed(3)})`,
                filter: `blur(${(ots1G * 2.5).toFixed(1)}px) drop-shadow(0 28px 36px rgba(0,0,0,0.56))`,
              }}
            >
              <Img
                src={staticFile("assets/friend_olive_explaining.png")}
                style={{ height: 830, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S1H (5280, 1250): HERO ASKING "سألته طيب وبناءً عليه؟!"        */}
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
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={35.12}
              enSize={26}
              enTokens={[
                { text: "I asked him:", at: 33.62 },
                { text: "Okay, so what follows?!", at: 34.08, gold: true },
              ]}
              arLines={[
                [
                  { text: "سألته:", at: 33.62, size: 52 },
                  { text: "طيب وبناءً عليه؟!", at: 34.08, size: 56, gold: true },
                ],
              ]}
            />

            <div style={{ position: "absolute", left: 95, top: 825, zIndex: 18 }}>
              <ThoughtBubble
                appearAt={34.05}
                width={285}
                height={195}
                tailSide="right"
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 40,
                    color: COLORS.darkText,
                    direction: "rtl",
                  }}
                >
                  وبناءً عليه؟!
                </span>
              </ThoughtBubble>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 200,
                right: 85,
                filter: "drop-shadow(0 28px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{ height: 960, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S3A (5280, 3300): BAN COLLAGE + 🚫 + CRIMSON + OTS HERO        */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 5280,
              top: 3300,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={40.94}
              enSize={24}
              enTokens={[
                { text: 'Any "Nisaa" in the Mushaf', at: 38.24, gold: true },
                { text: "does NOT", at: 40.15, neg: true },
                { text: "mean women!", at: 40.6 },
              ]}
              arLines={[
                [
                  {
                    text: "بص أي كلمة نساء في المصحف",
                    at: 38.24,
                    size: 46,
                    gold: true,
                  },
                ],
                [
                  { text: "اعرف إنه", at: 39.8, size: 46 },
                  { text: "مش", at: 40.2, size: 48, neg: true },
                  { text: "مقصود بيها الستات!", at: 40.4, size: 44 },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                top: 845,
                left: "50%",
                width: 720,
                height: 600,
                transform: `translateX(calc(-50% + ${(ots3A * 185).toFixed(1)}px)) scale(${lerp(1.0, 0.8, ots3A).toFixed(3)})`,
                filter:
                  ots3A > 0.05
                    ? `blur(${(ots3A * 3.0).toFixed(1)}px)`
                    : undefined,
              }}
            >
              <Img
                src={staticFile("assets/icon_inheritance.png")}
                style={{
                  position: "absolute",
                  top: 20,
                  left: "50%",
                  transform: "translateX(-50%)",
                  height: 220,
                }}
              />
              <Img
                src={staticFile("assets/icon_hijab.png")}
                style={{
                  position: "absolute",
                  bottom: 50,
                  right: 60,
                  height: 215,
                }}
              />
              <Img
                src={staticFile("assets/icon_divorce.png")}
                style={{
                  position: "absolute",
                  bottom: 70,
                  left: 50,
                  height: 175,
                }}
              />
              <ProhibitionStamp
                size={450}
                progress={ban3APop}
                left="50%"
                top="50%"
                variant="outlined"
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S3B (6600, 2900): SARCASTIC CLAP                               */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 6600,
              top: 2900,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={590}
              fadeOutAt={42.78}
              enSize={30}
              enTokens={[
                { text: "Bravo!", at: 41.16, gold: true },
                { text: "Bravo!", at: 42.0, gold: true },
                { text: "Bravo!", at: 42.66, gold: true },
              ]}
              arLines={[
                [
                  { text: "الله!", at: 41.16, size: 68, gold: true },
                  { text: "الله!", at: 42.0, size: 68, gold: true },
                  { text: "الله!", at: 42.66, size: 68, gold: true },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={580}
              fadeOutAt={45.02}
              enSize={26}
              enTokens={[
                { text: "Clap, kid!", at: 42.98, gold: true },
                { text: "Why aren't you clapping?", at: 43.55 },
                { text: "Bravo, kid!", at: 44.75, gold: true },
              ]}
              arLines={[
                [
                  { text: "سقّف يا ابني!", at: 42.98, size: 54, gold: true },
                  { text: "إنت ما بتسقّفش ليه؟", at: 43.55, size: 46 },
                ],
                [{ text: "الله يا ابني!", at: 44.75, size: 52, gold: true }],
              ]}
            />

            <div
              style={{
                position: "absolute",
                top: 860,
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 460,
                  height: 460,
                  borderRadius: "50%",
                  border: "5px solid rgba(245,216,168,0.55)",
                  opacity: 1 - clapBeat,
                  transform: `scale(${(0.82 + clapBeat * 0.45).toFixed(3)})`,
                }}
              />
              <Img
                src={staticFile("assets/icon_clap.png")}
                style={{
                  height: 500,
                  transform: `scale(${(1 + clapBeat * 0.14).toFixed(3)})`,
                  filter: "drop-shadow(0 24px 36px rgba(0,0,0,0.58))",
                }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S3C (6600, 850): HERO THINKING + QUESTION CLOUD                */}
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
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={49.84}
              enSize={23}
              enTokens={[
                { text: "I've", at: 45.28 },
                { text: "NEVER", at: 46.14, neg: true },
                { text: "been curious about pointless info...", at: 46.4 },
              ]}
              arLines={[
                [
                  { text: "أنا عمري في حياتي", at: 45.28, size: 44 },
                  { text: "ما كنت", at: 46.14, size: 46, neg: true },
                ],
                [
                  {
                    text: "شخص فضولي في معلومة ملهاش لازمة...",
                    at: 46.4,
                    size: 42,
                  },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={52.95}
              enSize={24}
              enTokens={[
                { text: "Except with", at: 50.24 },
                { text: "this guy —", at: 50.7, gold: true },
                { text: 'what DOES "Nisaa" mean?!', at: 51.95, gold: true },
              ]}
              arLines={[
                [
                  { text: "إلا مع", at: 50.24, size: 46 },
                  { text: "الشخص ده", at: 50.7, size: 50, gold: true },
                ],
                [
                  {
                    text: "بقيت هموت وأعرف: أومال نساء يعني إيه؟!",
                    at: 51.2,
                    size: 40,
                    gold: true,
                  },
                ],
              ]}
            />

            <div style={{ position: "absolute", left: 85, top: 825, zIndex: 18 }}>
              <ThoughtBubble
                appearAt={51.95}
                width={325}
                height={200}
                tailSide="right"
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 30,
                    color: COLORS.darkText,
                    direction: "rtl",
                    whiteSpace: "nowrap",
                  }}
                >
                  نساء يعني إيه؟!
                </span>
              </ThoughtBubble>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 195,
                right: 85,
                filter: "drop-shadow(0 28px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/hero_thinking.png")}
                style={{ height: 960, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S3D (7920, 1250): FRIEND SHRUG + MUSHAF CLOUD + ! + OTS        */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 7920,
              top: 1250,
              width: 1080,
              height: 1920,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transformOrigin: "540px 1080px",
                transform: `translate(${lerp(0, 190, ots3D).toFixed(1)}px, ${lerp(0, 42, ots3D).toFixed(1)}px) scale(${lerp(1.0, 0.82, ots3D).toFixed(4)})`,
                filter:
                  ots3D > 0.05
                    ? `blur(${(ots3D * 2.4).toFixed(2)}px)`
                    : undefined,
              }}
            >
              <ConnectedBilingualBlock
                top={565}
                fadeOutAt={55.86}
                enSize={24}
                enTokens={[
                  { text: "Here I got", at: 53.2 },
                  { text: "an answer", at: 53.66 },
                  { text: "no less", at: 54.08, gold: true },
                  { text: "brilliant than his tafsir!", at: 54.64, gold: true },
                ]}
                arLines={[
                  [
                    { text: "وهنا خدت إجابة", at: 53.2, size: 46 },
                    { text: "لا تقل عبقرية!", at: 54.08, size: 50, gold: true },
                  ],
                  [
                    { text: "عن", at: 55.02, size: 40 },
                    { text: "التفسير", at: 55.16, size: 42, gold: true },
                    { text: "اللي قاله لي", at: 55.62, size: 40 },
                  ],
                ]}
              />

              {t >= 54.95 && (
                <div
                  style={{
                    position: "absolute",
                    right: 115,
                    top: 790,
                    zIndex: 20,
                  }}
                >
                  <ThoughtBubble appearAt={54.97} width={225} height={170}>
                    <Img
                      src={staticFile("assets/icon_open_mushaf.png")}
                      style={{ height: 100, width: "auto" }}
                    />
                  </ThoughtBubble>
                </div>
              )}

              {exclaim3D > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 795,
                    transform: `translate(-50%, ${((1 - exclaim3D) * 20).toFixed(1)}px) scale(${exclaim3D.toFixed(3)})`,
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 110,
                    color: COLORS.creamText,
                    textShadow:
                      "0 0 32px rgba(255,255,255,0.9), 0 0 60px rgba(210,52,52,0.7)",
                    lineHeight: 1,
                  }}
                >
                  !
                </div>
              )}

              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 245,
                  transform: "translateX(-50%)",
                  filter: "drop-shadow(0 26px 38px rgba(0,0,0,0.56))",
                }}
              >
                <Img
                  src={staticFile("assets/friend_shrugging.png")}
                  style={{ height: 830, width: "auto" }}
                />
              </div>
            </div>

            <SideEditorialCallout
              side="right"
              offsetX={130}
              top={605}
              at={56.1}
              fadeOutAt={58.02}
              maxWidth={580}
              enText='NO IDEA — JUST "NOT WOMEN"!'
              arWords={[
                { text: "قال لي: معرفش يعني إيه،", at: 56.1, size: 42 },
                { text: "بس", at: 57.22, size: 46 },
                { text: "مش", at: 57.46, size: 50, neg: true },
                { text: "يعني ستات!", at: 57.7, size: 48 },
              ]}
            />
          </div>

          {/* ============================================================== */}
          {/* S3E (7920, 3300): HERO SPLIT-CLAUSE + DoF ERASE RULINGS 🚫     */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 7920,
              top: 3300,
              width: 1080,
              height: 1920,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${lerp(1.0, 0.94, dof3E).toFixed(4)})`,
                opacity: lerp(1, 0.42, dof3E),
                filter:
                  dof3E > 0.02
                    ? `blur(${(dof3E * 9.5).toFixed(2)}px)`
                    : undefined,
              }}
            >
              {/* Split-Clause Callouts beside Hero (ZERO vertical stacked column!) */}
              <SideEditorialCallout
                side="right"
                offsetX={55}
                top={640}
                at={58.36}
                fadeOutAt={59.72}
                maxWidth={340}
                enText="THEN I UNDERSTOOD"
                arWords={[
                  { text: "هنا أنا", at: 58.36, size: 46 },
                  { text: "فهمت", at: 58.72, size: 54, gold: true },
                ]}
              />

              <SideEditorialCallout
                side="left"
                offsetX={55}
                top={640}
                at={59.1}
                fadeOutAt={59.72}
                maxWidth={340}
                enText="THE WHOLE POINT"
                arWords={[
                  { text: "هي الفكرة", at: 59.1, size: 44, gold: true },
                  { text: "كلها إيه:", at: 59.54, size: 44 },
                ]}
              />

              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 190,
                  transform: "translateX(-50%)",
                  filter: "drop-shadow(0 28px 42px rgba(0,0,0,0.6))",
                }}
              >
                <Img
                  src={staticFile("assets/hero_explaining.png")}
                  style={{ height: 960, width: "auto" }}
                />
              </div>
            </div>

            {t >= 59.85 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 36,
                  zIndex: 25,
                }}
              >
                <ConnectedBilingualBlock
                  top={585}
                  fadeOutAt={61.2}
                  enSize={28}
                  enTokens={[
                    { text: "HOW TO", at: 59.92, gold: true },
                    { text: "ERASE", at: 60.16, neg: true },
                    { text: "THE RULINGS!", at: 60.4, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "إزاي", at: 59.92, size: 64 },
                      { text: "ألغي", at: 60.16, size: 68, neg: true },
                      { text: "الأحكام!", at: 60.4, size: 68, gold: true },
                    ],
                  ]}
                />

                <div
                  style={{
                    position: "relative",
                    marginTop: 180,
                    width: 580,
                    height: 430,
                    transform: `translateY(${((1 - rulings3EDrop) * -170).toFixed(1)}px) scale(${(0.84 + 0.16 * rulings3EDrop).toFixed(3)})`,
                    opacity: prog(t, 59.88, 60.12, softOut),
                  }}
                >
                  <Img
                    src={staticFile("assets/icon_inheritance.png")}
                    style={{
                      position: "absolute",
                      top: 10,
                      left: "50%",
                      transform: "translateX(-50%)",
                      height: 205,
                    }}
                  />
                  <Img
                    src={staticFile("assets/icon_hijab.png")}
                    style={{
                      position: "absolute",
                      bottom: 24,
                      right: 45,
                      height: 200,
                    }}
                  />
                  <Img
                    src={staticFile("assets/icon_divorce.png")}
                    style={{
                      position: "absolute",
                      bottom: 42,
                      left: 42,
                      height: 165,
                    }}
                  />
                  <ProhibitionStamp
                    size={380}
                    progress={ban3EPop}
                    left="50%"
                    top="50%"
                    variant="outlined"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* S3G (9240, 2900): AI LAPTOP + REAL CHATGPT & CLAUDE LOGOS      */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 9240,
              top: 2900,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={565}
              fadeOutAt={68.48}
              enSize={27}
              enTokens={[
                { text: "Enough", at: 67.42, neg: true },
                { text: "gatekeeping", at: 67.82, gold: true },
                { text: "over religion!", at: 68.24 },
              ]}
              arLines={[
                [
                  { text: "كفاية", at: 67.42, size: 54, neg: true },
                  { text: "وصاية بقى", at: 67.82, size: 54, gold: true },
                  { text: "ع الدين!", at: 68.24, size: 52 },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={72.0}
              enSize={23}
              enTokens={[
                { text: "Did they have", at: 68.68 },
                { text: "ChatGPT", at: 69.14, gold: true },
                { text: "or", at: 69.84 },
                { text: "Claude", at: 70.04, gold: true },
                { text: "to search info like you?", at: 70.3 },
              ]}
              arLines={[
                [
                  { text: "كان عندهم", at: 68.68, size: 44 },
                  { text: "ChatGPT", at: 69.14, size: 46, gold: true },
                  { text: "ولا", at: 69.84, size: 44 },
                  { text: "Claude", at: 70.04, size: 46, gold: true },
                ],
                [{ text: "عشان يسرشوا على المعلومات زيك؟", at: 70.3, size: 42 }],
              ]}
            />

            <div
              style={{
                position: "absolute",
                top: 760,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 170,
                zIndex: 20,
              }}
            >
              {t >= 69.08 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    opacity: prog(t, 69.08, 69.28, softOut),
                    transform: `translateY(${((1 - gpt3GPop) * 28).toFixed(1)}px) scale(${(0.84 + 0.16 * gpt3GPop).toFixed(3)})`,
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        width: 220,
                        height: 220,
                        borderRadius: "50%",
                        background:
                          "radial-gradient(circle, rgba(16,163,127,0.34) 0%, rgba(16,163,127,0) 70%)",
                      }}
                    />
                    <Img
                      src={staticFile("assets/logo_chatgpt.png")}
                      style={{
                        height: 150,
                        width: 150,
                        filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.55))",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 32,
                      color: COLORS.creamText,
                    }}
                  >
                    ChatGPT
                  </span>
                </div>
              )}

              {t >= 70.0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    opacity: prog(t, 70.0, 70.2, softOut),
                    transform: `translateY(${((1 - claude3GPop) * 28).toFixed(1)}px) scale(${(0.84 + 0.16 * claude3GPop).toFixed(3)})`,
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        width: 220,
                        height: 220,
                        borderRadius: "50%",
                        background:
                          "radial-gradient(circle, rgba(217,119,87,0.36) 0%, rgba(217,119,87,0) 70%)",
                      }}
                    />
                    <Img
                      src={staticFile("assets/logo_claude.png")}
                      style={{
                        height: 150,
                        width: 150,
                        filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.55))",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 32,
                      color: COLORS.gold,
                    }}
                  >
                    Claude
                  </span>
                </div>
              )}
            </div>

            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 300,
                transform: `translateX(-50%) translateY(${((1 - laptop3GPop) * 40).toFixed(1)}px) scale(${(0.92 + 0.08 * laptop3GPop).toFixed(3)})`,
                opacity: prog(t, 67.45, 67.75, softOut),
                filter: "drop-shadow(0 28px 44px rgba(0,0,0,0.62))",
                zIndex: 12,
              }}
            >
              <Img
                src={staticFile("assets/icon_ai_laptop.png")}
                style={{ height: 540, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S5A (9240, 850): HERO REASSURE + DoF CLIMAX                    */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 9240,
              top: 850,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={94.7}
              enSize={25}
              enTokens={[
                { text: 'As for what "Nisaa" means', at: 92.3, gold: true },
                { text: "in the Quran...", at: 93.6 },
              ]}
              arLines={[
                [{ text: "أما لو حابب تعرف يعني إيه", at: 92.26, size: 46 }],
                [{ text: "نساء في القرآن...", at: 93.3, size: 54, gold: true }],
              ]}
            />

            <ConnectedBilingualBlock
              top={555}
              fadeOutAt={99.72}
              enSize={24}
              enTokens={[
                { text: "Mentioning women among desires", at: 96.5, gold: true },
                { text: "does NOT", at: 98.12, neg: true },
                { text: "mean for every single human!", at: 98.6 },
              ]}
              arLines={[
                [
                  {
                    text: "وذكر النساء ضمن الشهوات",
                    at: 96.45,
                    size: 46,
                    gold: true,
                  },
                ],
                [
                  { text: "مش", at: 98.12, size: 48, neg: true },
                  { text: "معناه إنها شهوة عند كل البشر!", at: 98.35, size: 44 },
                ],
              ]}
            />

            <div
              style={{
                position: "absolute",
                bottom: 190,
                left: "50%",
                transform: "translateX(-50%)",
                opacity: lerp(1, 0.42, dof5A),
                filter: `blur(${(dof5A * 8.5).toFixed(1)}px) drop-shadow(0 28px 36px rgba(0,0,0,0.58))`,
              }}
            >
              <Img
                src={staticFile("assets/hero_explaining.png")}
                style={{ height: 960, width: "auto" }}
              />
            </div>

            {dof5A > 0.02 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  opacity: dof5A,
                  transform: `scale(${lerp(0.9, 1.0, dof5A).toFixed(3)})`,
                  zIndex: 25,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_EN,
                    fontWeight: 700,
                    fontSize: 30,
                    color: COLORS.gold,
                    textAlign: "center",
                  }}
                >
                  Let me reassure you: it simply means women!
                </div>
                <div
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 68,
                    color: COLORS.creamText,
                    textShadow:
                      "0 0 34px rgba(245,216,168,0.55), 0 8px 24px rgba(0,0,0,0.7)",
                    direction: "rtl",
                  }}
                >
                  نساء يعني <span style={{ color: COLORS.gold }}>ستات عادي!</span>
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* S5B (10560, 1250): FATHER & KIDS + DRESS / THOBE / CONTROLLER  */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 10560,
              top: 1250,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={540}
              fadeOutAt={104.44}
              enSize={24}
              enTokens={[
                { text: "Like a father gathering his", at: 100.0 },
                { text: "sons & daughters:", at: 101.2, gold: true },
                { text: "I brought all your wishes!", at: 102.5, gold: true },
              ]}
              arLines={[
                [
                  { text: "زي لما أب يجمع كل", at: 99.95, size: 46 },
                  { text: "ولاده وبناته", at: 101.3, size: 48, gold: true },
                ],
                [
                  {
                    text: "ويقولهم جبتلكم كل اللي نفسكم فيه:",
                    at: 102.3,
                    size: 42,
                    gold: true,
                  },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={515}
              fadeOutAt={106.44}
              enSize={26}
              enTokens={[
                { text: "Dresses,", at: 104.64, gold: true },
                { text: "Galabiyas,", at: 105.18, gold: true },
                { text: "& PlayStation!", at: 105.9, gold: true },
              ]}
              arLines={[
                [
                  { text: "فساتين،", at: 104.64, size: 52, gold: true },
                  { text: "وجلاليب،", at: 105.18, size: 52, gold: true },
                  { text: "وبلايستيشن!", at: 105.9, size: 52, gold: true },
                ],
              ]}
            />

            <ConnectedBilingualBlock
              top={530}
              fadeOutAt={109.52}
              enSize={24}
              enTokens={[
                { text: "We all immediately know", at: 106.64 },
                { text: "what's for whom —", at: 107.68, gold: true },
                { text: "except ONE guy!", at: 109.1, neg: true },
              ]}
              arLines={[
                [{ text: "على طول كلنا نعرف", at: 106.64, size: 46 }],
                [
                  {
                    text: "الفساتين لمين والجلاليب لمين،",
                    at: 107.68,
                    size: 42,
                    gold: true,
                  },
                  { text: "ما عدا واحد بس!", at: 109.1, size: 44, neg: true },
                ],
              ]}
            />

            {/* Free gift icons popping on exact spoken cues (NO boxes!) */}
            {[
              {
                at: 104.64,
                src: "assets/icon_dress.png",
                ar: "فساتين",
                en: "Dresses",
                left: 695,
                top: 730,
                h: 190,
              },
              {
                at: 105.18,
                src: "assets/icon_thobe.png",
                ar: "جلاليب",
                en: "Galabiyas",
                left: 410,
                top: 660,
                h: 195,
              },
              {
                at: 105.9,
                src: "assets/icon_controller.png",
                ar: "بلايستيشن",
                en: "PlayStation",
                left: 130,
                top: 750,
                h: 145,
              },
            ].map((ic, idx) => {
              if (t < ic.at) return null;
              const p = spring({
                frame: Math.max(0, frame - Math.round(ic.at * fps)),
                fps,
                config: SPRING_MID,
              });
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: ic.left,
                    top: ic.top,
                    width: 260,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    opacity: prog(t, ic.at, ic.at + 0.18, softOut),
                    transform: `translateY(${((1 - p) * 26).toFixed(1)}px) scale(${(0.84 + 0.16 * p).toFixed(3)})`,
                    zIndex: 20,
                  }}
                >
                  <Img
                    src={staticFile(ic.src)}
                    style={{
                      height: ic.h,
                      filter: "drop-shadow(0 0 22px rgba(245,216,168,0.34))",
                    }}
                  />
                  <span
                    style={{
                      marginTop: 6,
                      fontFamily: FONT_AR,
                      fontWeight: 700,
                      fontSize: 32,
                      color: COLORS.creamText,
                    }}
                  >
                    {ic.ar}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 600,
                      fontSize: 19,
                      color: COLORS.gold,
                    }}
                  >
                    {ic.en}
                  </span>
                </div>
              );
            })}

            <div
              style={{
                position: "absolute",
                bottom: 165,
                left: "50%",
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 26px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/scene_father_kids.png")}
                style={{ height: 800, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S5C (10560, 3300): FRIEND SHRUG PUNCHLINE                      */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 10560,
              top: 3300,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={560}
              fadeOutAt={111.55}
              enSize={26}
              enTokens={[
                { text: "He'll ask you:", at: 110.2 },
                { text: 'What are "dresses"?!', at: 110.75, gold: true },
              ]}
              arLines={[
                [
                  { text: "هيقولك:", at: 110.2, size: 52 },
                  { text: "يعني إيه فساتين؟!", at: 110.75, size: 56, gold: true },
                ],
              ]}
            />

            <div style={{ position: "absolute", right: 90, top: 810, zIndex: 18 }}>
              <ThoughtBubble
                appearAt={110.75}
                width={285}
                height={190}
                tailSide="left"
              >
                <span
                  style={{
                    fontFamily: FONT_AR,
                    fontWeight: 700,
                    fontSize: 40,
                    color: COLORS.darkText,
                    direction: "rtl",
                  }}
                >
                  يعني إيه فساتين؟!
                </span>
              </ThoughtBubble>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 200,
                left: 95,
                filter: "drop-shadow(0 28px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/friend_shrugging.png")}
                style={{ height: 950, width: "auto" }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* S5D (11880, 2900): HERO "سلام." FINALE (SHIFTED TO 112.06s!)   */}
          {/* ============================================================== */}
          <div
            style={{
              position: "absolute",
              left: 11880,
              top: 2900,
              width: 1080,
              height: 1920,
            }}
          >
            <ConnectedBilingualBlock
              top={565}
              enSize={36}
              enTokens={[{ text: "Peace.", at: 112.06, gold: true }]}
              arLines={[[{ text: "سلام.", at: 112.06, size: 80, gold: true }]]}
            />

            <div
              style={{
                position: "absolute",
                bottom: 190,
                left: "50%",
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 28px 36px rgba(0,0,0,0.58))",
              }}
            >
              <Img
                src={staticFile("assets/hero_neutral.png")}
                style={{ height: 980, width: "auto" }}
              />
            </div>
          </div>
        </WorldCam>

        {/* SCREEN-SPACE OVER-THE-SHOULDER HERO (True Foreground Parallax!) */}
        <OverTheShoulderHero
          progress={ots1B}
          height={980}
          fromX={-520}
          toX={-30}
        />
        <OverTheShoulderHero
          progress={ots1G}
          height={960}
          fromX={-520}
          toX={-30}
        />
        <OverTheShoulderHero
          progress={ots3A}
          height={960}
          fromX={-520}
          toX={-30}
        />
        <OverTheShoulderHero
          progress={ots3D}
          height={980}
          fromX={-520}
          toX={-30}
        />
      </CircularIrisWipe>

      {/* =================================================================== */}
      {/* CREAM IRIS 1 (35.02 -> 38.70s): 3 RULINGS (HIJAB/INHERIT/DIVORCE)   */}
      {/* =================================================================== */}
      {t >= 35.02 && t < 38.74 && (
        <CircularIrisWipe
          mode="open"
          startSec={35.02}
          originX="25%"
          originY="55%"
          zIndex={30}
        >
          <CircularIrisWipe
            mode="close"
            startSec={38.12}
            background={CREAM_BG}
            zIndex={30}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${lerp(0.98, 1.12, prog(t, 35.02, 38.2, midSmooth)).toFixed(4)})`,
                transformOrigin: "540px 960px",
              }}
            >
              <ConnectedBilingualBlock
                top={520}
                fadeOutAt={38.05}
                darkBg={false}
                enSize={25}
                enTokens={[
                  { text: "He said: rulings of", at: 35.2 },
                  { text: "Hijab,", at: 35.96, gold: true },
                  { text: "Inheritance,", at: 36.64, gold: true },
                  { text: "& Divorce!", at: 37.26, gold: true },
                ]}
                arLines={[
                  [
                    { text: "قالي أحكام بقى", at: 35.2, size: 48 },
                    { text: "الحجاب،", at: 35.96, size: 52, gold: true },
                    { text: "والميراث،", at: 36.64, size: 52, gold: true },
                    { text: "والطلاق!", at: 37.26, size: 52, gold: true },
                  ],
                ]}
              />

              {/* Free transparent icons popping on spoken cues (NO boxes!) */}
              {[
                {
                  at: 35.92,
                  src: "assets/icon_hijab.png",
                  ar: "الحجاب",
                  en: "Hijab",
                  left: 690,
                  top: 760,
                  h: 210,
                },
                {
                  at: 36.6,
                  src: "assets/icon_inheritance.png",
                  ar: "الميراث",
                  en: "Inheritance",
                  left: 410,
                  top: 685,
                  h: 215,
                },
                {
                  at: 37.22,
                  src: "assets/icon_divorce.png",
                  ar: "الطلاق",
                  en: "Divorce",
                  left: 135,
                  top: 780,
                  h: 170,
                },
              ].map((ic, idx) => {
                if (t < ic.at) return null;
                const p = spring({
                  frame: Math.max(0, frame - Math.round(ic.at * fps)),
                  fps,
                  config: SPRING_MID,
                });
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      left: ic.left,
                      top: ic.top,
                      width: 260,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      opacity: prog(t, ic.at, ic.at + 0.18, softOut),
                      transform: `translateY(${((1 - p) * 28).toFixed(1)}px) scale(${(0.84 + 0.16 * p).toFixed(3)})`,
                    }}
                  >
                    <Img
                      src={staticFile(ic.src)}
                      style={{
                        height: ic.h,
                        filter: "drop-shadow(0 14px 24px rgba(68,43,29,0.24))",
                      }}
                    />
                    <span
                      style={{
                        marginTop: 8,
                        fontFamily: FONT_AR,
                        fontWeight: 700,
                        fontSize: 34,
                        color: COLORS.darkText,
                      }}
                    >
                      {ic.ar}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_EN,
                        fontWeight: 600,
                        fontSize: 21,
                        color: COLORS.bronzeText,
                      }}
                    >
                      {ic.en}
                    </span>
                  </div>
                );
              })}

              <div
                style={{
                  position: "absolute",
                  bottom: 135,
                  left: "50%",
                  transform: "translateX(-50%)",
                  filter: "drop-shadow(0 24px 30px rgba(42,25,16,0.28))",
                }}
              >
                <Img
                  src={staticFile("assets/friend_olive_explaining.png")}
                  style={{ height: 800, width: "auto" }}
                />
              </div>
            </div>
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* =================================================================== */}
      {/* CREAM IRIS 2 (60.80 -> 67.94s): TAFSIR / IBN KATHIR + 3 CARDS       */}
      {/* Warm Cream Explanation Beat -> crisp CircularIrisWipe back!         */}
      {/* =================================================================== */}
      {t >= 60.8 && t < 67.96 && (
        <CircularIrisWipe mode="open" startSec={60.8} zIndex={35}>
          <CircularIrisWipe
            mode="close"
            startSec={67.34}
            background={CREAM_BG}
            zIndex={35}
          >
            <WorldCam
              pose={creamTafsirCam}
              prevPose={prevCreamTafsirCam}
              canvasWidth={1080}
              canvasHeight={1920}
              zIndex={5}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${lerp(1.0, 0.92, cards3FDof).toFixed(4)})`,
                  opacity: lerp(1.0, 0.34, cards3FDof),
                  filter:
                    cards3FDof > 0.02
                      ? `blur(${(cards3FDof * 7.5).toFixed(2)}px)`
                      : undefined,
                }}
              >
                <ConnectedBilingualBlock
                  top={550}
                  fadeOutAt={62.26}
                  darkBg={false}
                  enSize={26}
                  enTokens={[
                    { text: "A very", at: 60.85 },
                    { text: "strong trend", at: 61.26, gold: true },
                    { text: "spreading...", at: 61.8, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "اتجاه", at: 60.85, size: 54 },
                      { text: "قوي جداً", at: 61.26, size: 56, gold: true },
                      { text: "منتشر...", at: 61.8, size: 56, gold: true },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={535}
                  fadeOutAt={64.96}
                  darkBg={false}
                  enSize={23}
                  enTokens={[
                    { text: "What do", at: 62.45 },
                    { text: "those scholars", at: 62.7, gold: true },
                    { text: "know more than you?", at: 63.62, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "هما", at: 62.42, size: 46 },
                      {
                        text: "المفسرين دول",
                        at: 62.62,
                        size: 50,
                        gold: true,
                      },
                      { text: "يعرفوا إيه", at: 63.62, size: 46 },
                    ],
                    [
                      { text: "أكتر", at: 64.3, size: 52, gold: true },
                      { text: "من اللي إنت تعرفه؟", at: 64.54, size: 46 },
                    ],
                  ]}
                />

                <div
                  style={{
                    position: "absolute",
                    right: 65,
                    top: 740,
                    transform: `scale(${(0.9 + 0.1 * page3FPop).toFixed(3)}) rotate(2.4deg)`,
                    opacity: prog(t, 60.95, 61.3, softOut),
                    filter: "drop-shadow(0 22px 32px rgba(42,25,16,0.28))",
                    zIndex: 10,
                  }}
                >
                  <Img
                    src={staticFile("assets/page_tafsir_mushaf.png")}
                    style={{ height: 590, width: "auto", borderRadius: 6 }}
                  />
                </div>

                <div
                  style={{
                    position: "absolute",
                    left: 45,
                    bottom: 205,
                    filter: "drop-shadow(0 24px 36px rgba(42,25,16,0.28))",
                    zIndex: 15,
                  }}
                >
                  <Img
                    src={staticFile("assets/scene_scholar_tafsir.png")}
                    style={{ height: 760, width: "auto" }}
                  />
                </div>
              </div>

              {t >= 65.12 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 28,
                    opacity: prog(t, 65.12, 65.4, softOut),
                  }}
                >
                  <ConnectedBilingualBlock
                    top={535}
                    fadeOutAt={67.3}
                    darkBg={false}
                    enSize={24}
                    enTokens={[
                      { text: "So they can", at: 65.24 },
                      {
                        text: "interpret the Quran",
                        at: 65.76,
                        gold: true,
                      },
                      { text: "and you", at: 66.46 },
                      { text: "CAN'T?", at: 66.74, neg: true },
                    ]}
                    arLines={[
                      [
                        { text: "عشان يقدروا", at: 65.24, size: 46 },
                        {
                          text: "يفسروا القرآن",
                          at: 65.76,
                          size: 52,
                          gold: true,
                        },
                      ],
                      [
                        { text: "وإنت", at: 66.46, size: 46 },
                        { text: "ما تقدرش؟", at: 66.74, size: 50, neg: true },
                      ],
                    ]}
                  />

                  <HorizontalInfoCards
                    cards={SCHOLAR_CARDS}
                    activeIndex={cardIdx}
                    startSec={65.12}
                    fadeOutAt={67.3}
                    top={775}
                    cardWidth={560}
                    cardHeight={365}
                    gap={44}
                    zIndex={30}
                  />
                </div>
              )}
            </WorldCam>
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* =================================================================== */}
      {/* CREAM IRIS 3 (71.82 -> 92.78s): CONTINUOUS 2D OPEN-WORLD            */}
      {/* Quran Circle -> Scholar + Tafsir -> WhatsApp + awtadcourses.com     */}
      {/* =================================================================== */}
      {t >= 71.82 && t < 92.8 && (
        <CircularIrisWipe mode="open" startSec={71.82} zIndex={40}>
          <CircularIrisWipe
            mode="close"
            startSec={92.18}
            background={CREAM_BG}
            zIndex={40}
          >
            <AmbientParallaxLayer
              camX={creamW4Cam.x}
              camY={creamW4Cam.y}
              scale={creamW4Cam.scale}
              worldWidth={3200}
              worldHeight={4400}
              orbs={CREAM_WORLD_ORBS}
            />

            <WorldCam
              pose={creamW4Cam}
              prevPose={prevCreamW4Cam}
              canvasWidth={3200}
              canvasHeight={4400}
              zIndex={5}
            >
              {/* 4A (0, 0): QURAN CIRCLE */}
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
                  fadeOutAt={74.92}
                  darkBg={false}
                  enSize={24}
                  enTokens={[
                    { text: "That's why in our weekly", at: 72.0 },
                    {
                      text: "Quran Companion circles...",
                      at: 73.25,
                      gold: true,
                    },
                  ]}
                  arLines={[
                    [{ text: "عشان كده إحنا كل مرة في", at: 71.95, size: 46 }],
                    [
                      {
                        text: "حلقات صاحب القرآن",
                        at: 73.15,
                        size: 52,
                        gold: true,
                      },
                      { text: "الأسبوعية...", at: 74.45, size: 46 },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={565}
                  fadeOutAt={77.15}
                  darkBg={false}
                  enSize={25}
                  enTokens={[
                    { text: "When we reach the", at: 75.15 },
                    { text: "reflection & Tafsir", at: 76.25, gold: true },
                    { text: "part...", at: 77.0 },
                  ]}
                  arLines={[
                    [{ text: "لما بنوصل للجزء الخاص", at: 75.1, size: 46 }],
                    [
                      {
                        text: "بالتدبر والتفسير...",
                        at: 76.25,
                        size: 54,
                        gold: true,
                      },
                    ],
                  ]}
                />

                <div
                  style={{
                    position: "absolute",
                    bottom: 340,
                    left: "50%",
                    transform: "translateX(-50%)",
                    filter: "drop-shadow(0 24px 34px rgba(42,25,16,0.28))",
                  }}
                >
                  <Img
                    src={staticFile("assets/scene_quran_circle.png")}
                    style={{ height: 630, width: "auto" }}
                  />
                </div>
              </div>

              {/* 4B (0, 2050): SCHOLAR + REAL TAFSIR PAGE */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 2050,
                  width: 1080,
                  height: 1920,
                }}
              >
                <ConnectedBilingualBlock
                  top={545}
                  fadeOutAt={81.62}
                  darkBg={false}
                  enSize={23}
                  enTokens={[
                    { text: "We make sure we read from", at: 77.45 },
                    { text: "Tafsir books", at: 79.0, gold: true },
                    { text: "or quote a", at: 79.9 },
                    { text: "real scholar!", at: 80.75, gold: true },
                  ]}
                  arLines={[
                    [
                      { text: "بنأكد إننا بنقرأ من", at: 77.4, size: 44 },
                      { text: "كتب التفسير", at: 79.04, size: 48, gold: true },
                    ],
                    [
                      { text: "أو بننقل كلام", at: 79.8, size: 44 },
                      {
                        text: "عالم من العلماء!",
                        at: 80.8,
                        size: 48,
                        gold: true,
                      },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={540}
                  fadeOutAt={85.92}
                  darkBg={false}
                  enSize={23}
                  enTokens={[
                    { text: "So", at: 81.82 },
                    { text: "NOBODY", at: 82.1, neg: true },
                    {
                      text: 'imagines it\'s a free-for-all to say "I reflected!"',
                      at: 82.55,
                    },
                  ]}
                  arLines={[
                    [
                      { text: "عشان", at: 81.82, size: 44 },
                      { text: "محدش", at: 82.1, size: 46, neg: true },
                      { text: "يتخيل إن ده باب مفتوح،", at: 82.55, size: 42 },
                    ],
                    [
                      {
                        text: "فأي حد يقولك أنا تأملت!",
                        at: 83.95,
                        size: 46,
                        gold: true,
                      },
                    ],
                  ]}
                />

                <div
                  style={{
                    position: "absolute",
                    right: 75,
                    top: 790,
                    transform: "rotate(2deg)",
                    filter: "drop-shadow(0 18px 28px rgba(42,25,16,0.22))",
                  }}
                >
                  <Img
                    src={staticFile("assets/page_tafsir_mushaf.png")}
                    style={{ height: 480, width: "auto", borderRadius: 6 }}
                  />
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: 240,
                    left: 85,
                    filter: "drop-shadow(0 22px 32px rgba(42,25,16,0.26))",
                  }}
                >
                  <Img
                    src={staticFile("assets/scene_scholar_tafsir.png")}
                    style={{ height: 670, width: "auto" }}
                  />
                </div>
              </div>

              {/* 4C (1400, 2050): WHATSAPP + AWTADCOURSES.COM + HERO */}
              <div
                style={{
                  position: "absolute",
                  left: 1400,
                  top: 2050,
                  width: 1080,
                  height: 1920,
                }}
              >
                <ConnectedBilingualBlock
                  top={520}
                  fadeOutAt={88.5}
                  darkBg={false}
                  enSize={25}
                  enTokens={[
                    { text: "If you'd like to", at: 86.26 },
                    { text: "join", at: 87.2, gold: true },
                    { text: "or learn the subscription details...", at: 87.7 },
                  ]}
                  arLines={[
                    [
                      { text: "لو حابب", at: 86.26, size: 48 },
                      { text: "تنضم", at: 87.24, size: 52, gold: true },
                      { text: "أو تعرف نظام الاشتراك...", at: 87.7, size: 44 },
                    ],
                  ]}
                />

                <ConnectedBilingualBlock
                  top={500}
                  fadeOutAt={92.06}
                  darkBg={false}
                  enSize={23}
                  enTokens={[
                    { text: "WhatsApp", at: 88.85, gold: true },
                    { text: "or visit", at: 89.85 },
                    { text: "awtadcourses.com", at: 90.15, gold: true },
                    { text: "for all details.", at: 91.25 },
                  ]}
                  arLines={[
                    [
                      { text: "هسيبلك رقم", at: 88.7, size: 42 },
                      { text: "الواتساب", at: 89.15, size: 46, gold: true },
                    ],
                    [
                      { text: "أو اكتب", at: 89.85, size: 40 },
                      {
                        text: "awtadcourses.com",
                        at: 90.15,
                        size: 38,
                        gold: true,
                      },
                      { text: "للتفاصيل.", at: 91.25, size: 40 },
                    ],
                  ]}
                />

                {/* Official transparent WhatsApp icon + clean domain underline (NO box!) */}
                <div
                  style={{
                    position: "absolute",
                    top: 725,
                    left: 0,
                    right: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 26,
                  }}
                >
                  <div
                    style={{
                      filter: "drop-shadow(0 12px 22px rgba(37,211,102,0.35))",
                    }}
                  >
                    <WhatsAppMark size={86} />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_EN,
                      fontWeight: 700,
                      fontSize: 48,
                      color: COLORS.darkText,
                      borderBottom: `4px solid ${COLORS.bronzeActive}`,
                      paddingBottom: 6,
                    }}
                  >
                    awtadcourses.com
                  </div>
                </div>

                <div
                  style={{
                    position: "absolute",
                    bottom: 185,
                    left: "50%",
                    transform: "translateX(-50%)",
                    filter: "drop-shadow(0 24px 30px rgba(42,25,16,0.26))",
                  }}
                >
                  <Img
                    src={staticFile("assets/hero_explaining.png")}
                    style={{ height: 830, width: "auto" }}
                  />
                </div>
              </div>
            </WorldCam>
          </CircularIrisWipe>
        </CircularIrisWipe>
      )}

      {/* WARM LIGHT FLASH REVEAL (0.38s locked transition into Sarcastic Clap) */}
      <LightFlashReveal startSec={40.95} peakOpacity={0.55} />

      {/* CLEAN ENDING FADE */}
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
