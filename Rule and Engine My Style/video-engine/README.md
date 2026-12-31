# Video Engine (`video-engine`)

Permanent, production-ready **Remotion 4.0.242** studio for the channel's locked 2.5D/3D Espresso visual identity (**`LivingCamera3D`**, `1080×1920`, `60fps`, `H.264`, `-14.0 LUFS`, zero music) — **«الدعوة إلى الله / CALLING TO ALLAH»**.

> Always read `..\CHANNEL_STYLE_BIBLE.md` and `..\AGENT_PRODUCTION_RULES.md` before starting a new video.

## Folder Layout

```text
video-engine/
├── package.json              # Locked Remotion 4.0.242 + React 18.3.1 + TS 5.6.3
├── tsconfig.json
├── remotion.config.ts        # yuv420p, h264, Chrome executable
├── public/
│   ├── assets/               # Populated by scripts/sync_assets.py
│   ├── pro_sfx/              # Populated by scripts/sync_assets.py
│   └── audio/                # Normalized -14.0 LUFS WAVs + word timestamp JSONs
├── scripts/
│   ├── prepare_audio.py      # Smart silence trim + 2-pass -14.0 LUFS WAV + Whisper JSON
│   ├── cutout_png.py         # #00FFFF background remover (+ --fix-steam flag)
│   ├── measure_surface.py    # Pixel & % bbox measurement for blank AI surfaces
│   ├── sync_assets.py        # Sync unified Assets/shared/*.png (+ optional video slug) + pro_sfx into public/
│   ├── extract_camera_track.py # Per-frame affine/similarity camera tracker (Law 9; OpenCV or pure NumPy/SciPy fallback)
│   └── render_video.ps1      # QA still & full 60fps MP4 wrapper + ffprobe
└── src/
    ├── index.ts
    ├── Root.tsx              # Register compositions here
    ├── engine/               # LOCKED reusable modules (import from "../engine")
    │   ├── index.ts
    │   ├── tokens.ts
    │   ├── Typography.tsx
    │   ├── CameraAndTransitions.tsx
    │   ├── ForensicPrimitives.tsx
    │   └── AudioLayer.tsx
    └── videos/
        └── Video02TazyinAlharam.tsx
```

## 4-Step Workflow for New Videos

### 1. Prepare Audio & Timestamps
```powershell
python scripts/prepare_audio.py "<input_audio>" "public/audio/<slug>.wav" "public/audio/<slug>_timestamps.json"
```
Automatically trims leading/trailing silence and interior silences `>0.35s` below `-35 dB` (leaving `0.15s` natural breath via FFmpeg `stop_silence=0.15`) **before** 2-pass `-14.0 LUFS` normalization and Whisper word-level timestamp extraction. Pass `--no-trim-silence` only when you explicitly want untrimmed audio.

### 2. Cut Out, Measure & Sync Unified Assets
Save every new ready-to-use transparent/real `.png` directly into the unified library **`Assets\shared\{hero,characters,icons,scenes,logos_docs,branding}\`** so future videos can reuse it immediately. Keep `Assets\videos\<slug>\raw_flow\` strictly as an archive for raw source images (`.jpg` / un-cutouts).

```powershell
# Cut out #00FFFF cyan backgrounds directly into Assets/shared/ (add --fix-steam for steam/glass objects)
python scripts/cutout_png.py --fix-steam "..\..\Assets\videos\<slug>\raw_flow\<raw.jpg>" "..\..\Assets\shared\icons\<name>.png"

# Measure blank billboard/tag/book surface before printing Arabic text in code
python scripts/measure_surface.py "..\..\Assets\shared\scenes\<scene.png>" --max-y-ratio 0.35

# Sync ALL unified Assets/shared/{hero,characters,icons,scenes,logos_docs} PNGs + pro_sfx into public/
# (<video_slug> is optional to layer extra PNGs from Assets/videos/<slug>/{icons,scenes,real_assets} on top)
python scripts/sync_assets.py
python scripts/sync_assets.py --clean
python scripts/sync_assets.py <slug>
```

### 3. Compose & Typecheck
Create `src/videos/<MyVideo>.tsx` importing **only** from `../engine`, register it in `src/Root.tsx`, and verify:
```powershell
npx tsc --noEmit
```

### 4. QA Stills, Fast `30fps` Draft, Frame-Range, Patch & Full `60fps` Master MP4
Always review with fast QA stills + a **`30fps` `-Draft` (`486×864`, JPEG ultrafast)** preview first before committing to the full **`1080×1920 @ 60fps` Master** render (`--crf=18`, PNG frame capture):
```powershell
# Fast 1-frame QA still (verify text centering & OTS right-edge margins before full render)
.\scripts\render_video.ps1 -CompId <CompId> -StillFrame 828

# Fast 30fps draft preview (486x864, --scale=0.45 --image-format=jpeg --jpeg-quality=65 --crf=28 --x264-preset=ultrafast -> my style videos\<CompId>_DRAFT.mp4)
.\scripts\render_video.ps1 -CompId <CompId30fpsDraft> -Draft

# Single-station / frame-range preview (~45-60s)
.\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\my style videos\<clip>.mp4"

# Fast single-scene patch onto an existing 60fps MP4 (renders only -Frames at full 1080x1920 into
# cache\patches\, then splices video + updated audio/SFX via frame-accurate ffmpeg filter_complex)
.\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" `
  -PatchBaseVideo "C:\Users\hazoz\OneDrive\Desktop\Social Media\my style videos\<base_final>.mp4" `
  -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\my style videos\<patched_final>.mp4"

# Full 60fps H.264 render to "my style videos\" + automatic ffprobe summary
.\scripts\render_video.ps1 -CompId <CompId>
```

#### Output Organization Convention (`my style videos\`)
- Render all temporary previews, clips, and drafts directly to the root of `my style videos\`.
- Once the final **`1080×1920 @ 60fps` Master** is approved, move it into its own dedicated folder `my style videos\<NN_video_slug>\` (e.g. `01_hob_alshahawat\`, `02_tazyin_alharam_riba\`) and delete the temporary draft(s) so the root stays completely clean.

## Locked Channel Laws (Enforced in Every Video)

- **Beat-by-Beat Visual Directing & Motion-Graphics Metaphors Law (Anti-Lazy-Sticker Rule):**
  - **Zero "Lazy Noun-Sticker" Scenes (Anti-Template Law):** NEVER default to `[Hero on right + 1 literal static icon on left + caption on top]` sitting unchanged for 5–8 seconds while only the camera zooms.
  - **Mandatory Second-by-Second Director Beat Sheet (`1–2s` Micro-Beats):** Before generating assets or writing Remotion code, divide every scene into `1–2 second` micro-beats where EVERY beat introduces a deliberate **visual action, transformation, comparison, cause-and-effect, or reveal** synced to the exact spoken words. No frame/composition may stay visually static for more than `~2 seconds` without a meaningful visual progression.
  - **Visual Metaphors & Kinetic Motion Graphics Over Literal Clipart:** Express the *idea and emotional contrast*, not just literal nouns — combine custom story illustrations with Remotion-coded editorial motion graphics (live checklists with animated `✓`/`✗`, comfort-bubble vs. true-scale pull-back reveals, animated meters/gauges, multi-step visual timelines `1 → 2 → 3`, scale-contrast morphs, parting veils/opening doors).
  - **Subtle Alive Motion on Characters & Props:** Give characters and key props organic, restrained motion (gentle breathing/floating, subtle reactive tilt/scale emphasis on spoken accents, ambient floating light motes) so scenes feel directed and alive rather than rigid pasted stickers.
- **Official Default 2.5D/3D Open-World Camera (`LivingCamera3D` + `AmbientParallaxLayer`):** All channel videos default to `LivingCamera3D` — true CSS 3D `perspective: 950px`, optical Z-dolly zoom from `pose.scale`, velocity-coupled 3D banking (`rotateY ±9.5°`, `rotateX ±5.5°`), 3D Z-arc transition swoops (up to `-230px`), gentle binocular 3D orbit (`±2.6°` yaw / `±1.1°` pitch), and multi-plane Z-depth CSS variables (`--cam-text-z: 42px` to keep crisp 3D depth without right-edge OTS clipping, `--cam-pop-z: 60px`, `--cam-card-z: 75px`, `--cam-behind-z: -195px`, characters at `0px`). Space stations closely (`~1150–1550px`) in X/Y/Z — ZERO black void, ZERO flat `y = 0` rows at `2400px`, ZERO vertical dividers. Always layer `AmbientParallaxLayer` (`0.45x` pan, `1 + (scale - 1) * 0.35` zoom) beneath the canvas. (`LivingCamera2D` and `OpenWorldCanvas` are retained for legacy backward compatibility.)
- **Living Camera & Accent Push-Ins:** NEVER use dead slow drift (`1.00 -> 1.16` over 10s). Issue purposeful camera moves every **`2–3s`**: Accent Push-In (`1.22x–1.62x` in `0.40–0.55s`) onto focal words/billboards/icons, smooth Reframing between items/speakers, and Pull-Back for OTS/comparisons. Keep `OverTheShoulderHero` in screen space outside `LivingCamera3D`.
- **Official Channel Branding (`Assets\shared\branding\`):** «الدعوة إلى الله / CALLING TO ALLAH» — finalized PNG assets: `channel_logo_square_1x1.png` (`2048×2048`), `channel_logo_circle.png` (`2048×2048`), and `channel_banner_16x9.png` (`2560×1440`).
- **Continuous Alive Zoom Creep (`Zoom Only, Zero Drift`):** During holds/wide shots between moves, keep a gentle continuous **`~3.5%/sec` zoom-in creep (`scale` only)** layered cleanly underneath `Accent Push-Ins`. **FORBIDDEN:** continuous X/Y camera drift during holds (`Zero Hold Drift`).
- **Smart Silence Trimming (`FFmpeg silenceremove`):** Runs automatically in `scripts/prepare_audio.py` before `-14.0 LUFS` 2-pass normalization and Whisper timestamps: removes dead leading/trailing silence and trims interior silences longer than `0.35s` below `-35 dB` while preserving `0.15s` natural breath (`--no-trim-silence` to disable).
- **Scene-Integrated Typography:** NEVER pin captions to the ceiling (`top: 280`, `400–500px` away from subjects). Anchor captions tightly (`40–100px`) above/beside/below the active subject (e.g., `top: 525–600`). When Arabic builds word-by-word inside a billboard/tag under a push-in, show only a sleek micro-English rim line with ZERO redundant Arabic above it. Place equations directly around icons (e.g., `مال` above banknotes, `مقابل الزمن` above hourglass, `= ربا!` below), comparisons above/below each icon with camera reframing, and dialogue above each speaker on their side.

## Locked Engine Primitives (`src/engine`)

- **`tokens.ts`**:
  - Warm Espresso/Cream channel defaults (`ESPRESSO_BG`, `CRIMSON_BG`, `CREAM_BG`, `LIGHT_FLASH_BG`, `COLORS`) — **never overwritten**.
  - Optional forensic spotlight & studio backdrop tokens: `BLUE_SPOTLIGHT_TL`, `CRIMSON_SPOTLIGHT_BR`, `STUDIO_WHITE`, `CHARCOAL_STUDIO_BG` (`#353535 -> #272727 -> #212121 -> #161616`), `CRIMSON_STUDIO_BG` (`#E30101 -> #580000`).
  - Fonts (`FONT_AR`, `FONT_EN`, `FONT_QURAN`), physics curves (`midSmooth`, `gentleSin`, `softOut`, `whipExp`, `heavyEaseOut`, `SPRING_MID`).
  - Durations & Named Physics Presets (exact measured values): `PAN_SEC = 0.50`, `OTS_SEC = 0.55`, `IRIS_SEC = 0.58`, `FLASH_SEC = 0.38`, `WORD_FADE_SEC = 0.16`, `WHIP_SEC = 0.36`, `WHIP_SNAP_SEC = 0.36`, `WHIP_CINEMATIC_SEC = 0.77` (`23f @ 30fps`), `SLAM_MEDIUM = 1.65` (`3nccz`), `SLAM_DRAMATIC = 2.88` (`fares_ref_1_niqab S04`), `ZOOM_EPIC_DOLLY = 4.35` (`fares_ref_3_mosques S03` cumulative Z-dolly), `IMPULSE_BUMP_FRAMES_30 = 8` (`~0.267s`), `RACK_FOCUS_BLUR_PX = 16` (`>11×` DoF bokeh drop), `FADE_TO_BLACK_SEC = 0.733` (`22f @ 30fps`), `FADE_TO_BLACK_FAST_SEC = 0.667` (`20f @ 30fps`, `fares_ref_3_mosques S11`), `BOTTOM_FEATHER_DEFAULT_PCT = 22`, `SELF_GLOW_BLUR_PX = 50`, `SILHOUETTE_STROBE_SEC = 0.15`, `MAX_CAM_BLUR = 7`.
  - Types & helpers: `CameraPose`, `CameraZoomKeyframe`, `CameraImpulseBump`, `CamTrackPoint`, `CamTrackSample`, `CharacterShadowMode`, `ParallaxOrb`, `CameraStation`, `ArToken`, `EnToken`, `QuranWord`, `InfoCardItem`, `SfxCue`, `prog`, `lerp`, `band`.
- **`Typography.tsx`**: `ConnectedBilingualBlock`, `SideEditorialCallout`, `BehindHeroText`, `QuranCard` (borderless warm cream — **locked & untouched**), `HorizontalInfoCards`, `StackedEmphasisList`, `KineticTrackText` (with opt-in `blurFromPx`, `skewXDeg`, `bloomGlow`, `glowColor`), and `PerWordBlurText`.
- **`CameraAndTransitions.tsx`**: `LivingCamera3D` (official default 2.5D/3D camera), `LivingCamera2D` (with `fps / 60` blur normalization) & `OpenWorldCanvas` (legacy compatibility), `AmbientParallaxLayer`, `CrimsonMoodLayer`, `CircularIrisWipe`, `LightFlashReveal`, `OverTheShoulderHero`, `ProhibitionStamp` (`"filled" | "outlined" | "classic" | "glossy3d"` + optional `slamFromScale` / slam-frame physics), `PopAsset` (with optional `fromX`, `fromY`, `blurStrength`, `shadowMode?: "glow" | "directional" | "none"`, `bottomFeatherPct`, and `selfGlowBlurPx`), `resolveCharacterShadow`, `DirectionalBlurFilter`, `AxisWhipSwap` (with optional `flashCardColor` and `flashCardFrames` for solid card flash wipes), `SilhouetteMatchCut`, `VerticalCollapseWipe` (`preset?: "topDown" | "midline"`), `ZoomLanding`, `CameraImpulseBumps`, `evalCamTrackRelative`, and `CameraZoom` (with opt-in `impulseBumps` & `impulseId`).
- **`ForensicPrimitives.tsx`** (promoted from `fares_ref_1_niqab` V3 + `fares_ref_3_mosques`):
  - From `fares_ref_1_niqab`: `CornerSpotlightBackdrop` (`mode="blue" | "crimson" | "white" | "espresso" | "cream" | "charcoal" | "crimsonStudio"`, overscan-safe living spot motion + optional `outro` / `hotGlow`), `PixelMosaicWipe` (`ltr`/`rtl`) + `PixelShatterOverlay`, `PixelSlitPortalReveal`, `RackFocusBackdrop`, `GlowPillMorph` (with `scaleKeys`), `FramedMediaCardExpand`, `RadialAccusationRig`, `ThoughtBubblePop`, `CommentBubbleCard` + `ExclamationBloom`, `CharacterPoseSwap` (multi-pose + `flipX` gaze turn + `shadowMode` + optional `bottomFeatherPct` & `selfGlowBlurPx`), and `FadeToBlack`.
  - From `fares_ref_3_mosques` (6 brand-new primitives + standalone wrappers): `HorizonStackReveal` (`S03` 3-layer masked Flag/Horizon → Skyline → Characters stack), `DocumentHighlightCard` (`S05/S06/S08` manuscript/book card with hollow highlight boxes & yellow highlighter bar), `PortraitQuoteSwapCard` (`S07a/b` portrait + navy banner + rule + mid-shot `grayscale()` & quote swap), `RadialZoomThroughCut` (`T1`/`T2` radial zoom-blur streak cut), `PixelateRegionOverlay` (`S03`/`S10` parent-locked mosaic censorship), `DiagonalPropFlyIn` (`S01` auto-tangent diagonal fly-in with `heavyEaseOut`), plus standalone wrappers `FeatheredCutout`, `SelfGlowWrapper`, and `WhiteCardFlashWipe`.
- **`AudioLayer.tsx`**: `MasterAudioTrack`, `OrganicSfxLayer`.

### Forensic Per-Frame Camera Extraction (`scripts/extract_camera_track.py`)
Extract true per-frame affine/similarity camera motion (`[frame, cum_scale, cum_tx_pct, cum_ty_pct]`) instead of bounding-box heuristics — immune to foreground clipping:
```powershell
python scripts/extract_camera_track.py "<video_path>" "<out_json>" --shots "1-104,172-211,..."
python scripts/extract_camera_track.py --self-test
```
Play back any extracted track in Remotion via `evalCamTrackRelative(frame, samples, refFrame)` from `../engine`.
