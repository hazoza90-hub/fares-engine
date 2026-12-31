# Video Engine (`video-engine`)

Permanent, production-ready **Remotion 4.0.242** studio for the channel's **Fares Cinema** visual identity (`CornerSpotlightBackdrop`, bold `1.5×–4.35×` `CameraZoom`, `AxisWhipSwap` with `42px` `DirectionalBlurFilter`, kinetic Arabic-first `PerWordBlurText`, `1080×1920`, `60fps`, `H.264`, `-14.0 LUFS`, zero music) — **«الدعوة إلى الله / CALLING TO ALLAH»**.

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
.\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<clip>.mp4"

# Fast single-scene patch onto an existing 60fps MP4 (renders only -Frames at full 1080x1920 into
# cache\patches\, then splices video + updated audio/SFX via frame-accurate ffmpeg filter_complex)
.\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" `
  -PatchBaseVideo "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<base_final>.mp4" `
  -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<patched_final>.mp4"

# Full 60fps H.264 render to "my style videos\" + automatic ffprobe summary
.\scripts\render_video.ps1 -CompId <CompId>
```

#### Output Organization Convention (`my style videos\`)
- Render all temporary previews, clips, and drafts directly to the root of `my style videos\`.
- Once the final **`1080×1920 @ 60fps` Master** is approved, move it into its own dedicated folder `my style videos\<NN_video_slug>\` (e.g. `01_hob_alshahawat\`, `02_tazyin_alharam_riba\`) and delete the temporary draft(s) so the root stays completely clean.

## Locked Channel Laws (Enforced in Every Video)

- **Pure Fares Cinema Storytelling Law (Anti-Lazy-Sticker & Anti-Dashboard Rule):**
  - **Zero "Lazy Noun-Sticker" Scenes (Anti-Template Law):** NEVER default to `[Hero on right + 1 literal static icon on left + caption on top]` sitting unchanged for 5–8 seconds while only the camera zooms.
  - **Mandatory Second-by-Second Director Beat Sheet (`1–2s` Micro-Beats):** Before generating assets or writing Remotion code, divide every scene into `1–2 second` micro-beats where EVERY beat introduces a deliberate **visual action, transformation, comparison, cause-and-effect, or reveal** synced to the exact spoken words. No frame/composition may stay visually static for more than `~2 seconds` without a meaningful visual progression.
  - **Pure Cinema Over Dashboard Widgets:** Express emotion and contrast through **intimate character framing, gaze/pose swaps (`CharacterPoseSwap` + `flipX`), bold kinetic typography (`PerWordBlurText`), dramatic lighting/spotlight shifts (`CornerSpotlightBackdrop`), Rack-Focus DoF (`RackFocusBackdrop`), and clean visual metaphors** (`ThoughtBubblePop`, `DocumentHighlightCard`, `PortraitQuoteSwapCard`, `HorizonStackReveal`, `SelfGlowWrapper`, `FeatheredCutout`). **BANNED:** corporate Dashboard progress bars, circular percentage rings, animated meters/gauges, HUD timelines, corporate checklists, and bottom SaaS HUD widgets!
  - **Subtle Alive Motion on Characters & Props:** Give characters and key props organic, restrained motion (gentle breathing, subtle reactive tilt/scale emphasis on spoken accents, decisive `CharacterPoseSwap` + `flipX` gaze turns) so scenes feel cinematically directed and alive.
- **Bold Fares Cinema Framing & Camera Law:**
  - Subject + kinetic typography MUST own **`70–88%` of the frame**; characters are **intentionally framed close & intimate (naturally cropped at mid-calf or waist)** — never shrunk tiny just to fit head-to-toe!
  - Use bold **`1.5×–4.35×` `CameraZoom`** (`ZOOM_EPIC_DOLLY = 4.35`, `SLAM_DRAMATIC = 2.88`, `SLAM_MEDIUM = 1.65`), `ZoomLanding`, `CameraImpulseBumps` (`8f @ 30fps`), `WHIP_SNAP_SEC = 0.36`, `WHIP_CINEMATIC_SEC = 0.77`, and **`AxisWhipSwap` with up to `42px` `DirectionalBlurFilter`**.
  - Default backdrop is clean, uncluttered **`CornerSpotlightBackdrop`** — ZERO noisy `dot-grid` or floating orbs unless explicitly requested. *(Legacy/opt-in only: `LivingCamera3D`, `LivingCamera2D`, `OpenWorldCanvas`, `AmbientParallaxLayer`.)*
- **Official Channel Branding (`Assets\shared\branding\`):** «الدعوة إلى الله / CALLING TO ALLAH» — finalized PNG assets: `channel_logo_square_1x1.png` (`2048×2048`), `channel_logo_circle.png` (`2048×2048`), and `channel_banner_16x9.png` (`2560×1440`).
- **Continuous Alive Zoom Creep (`Zoom Only, Zero Drift`):** During brief holds between moves, keep a gentle continuous **`scale`-only zoom-in creep**. **FORBIDDEN:** continuous X/Y camera drift during holds (`Zero Hold Drift`).
- **Smart Silence Trimming (`FFmpeg silenceremove`):** Runs automatically in `scripts/prepare_audio.py` before `-14.0 LUFS` 2-pass normalization and Whisper timestamps: removes dead leading/trailing silence and trims interior silences longer than `0.35s` below `-35 dB` while preserving `0.15s` natural breath (`--no-trim-silence` to disable).
- **Kinetic Arabic-First Focal Typography Law:** Primary storytelling uses **HUGE, BOLD, GLOWING Arabic (`76–108px`, 1–4 punch words per beat via `PerWordBlurText` / `KineticTrackText`) placed directly beside the character's head, shoulder, or hand** — ZERO tiny ceiling paragraphs, ZERO empty dead void between text and subject, and ZERO forced English subtitle lines above every beat. (`ConnectedBilingualBlock` is **opt-in only** when the user explicitly requests English subtitles; `QuranCard` remains 100% borderless Warm Cream.) When text appears inside a billboard/document (`DocumentHighlightCard` / `PortraitQuoteSwapCard`), focus the camera directly on it with ZERO redundant Arabic above it.

## Locked Engine Primitives (`src/engine`)

- **`tokens.ts`**:
  - Warm Espresso/Cream channel defaults (`ESPRESSO_BG`, `CRIMSON_BG`, `CREAM_BG`, `LIGHT_FLASH_BG`, `COLORS`) — **never overwritten**.
  - Optional forensic spotlight & studio backdrop tokens: `BLUE_SPOTLIGHT_TL`, `CRIMSON_SPOTLIGHT_BR`, `STUDIO_WHITE`, `CHARCOAL_STUDIO_BG` (`#353535 -> #272727 -> #212121 -> #161616`), `CRIMSON_STUDIO_BG` (`#E30101 -> #580000`).
  - Fonts (`FONT_AR`, `FONT_EN`, `FONT_QURAN`), physics curves (`midSmooth`, `gentleSin`, `softOut`, `whipExp`, `heavyEaseOut`, `SPRING_MID`).
  - Durations & Named Physics Presets (exact measured values): `PAN_SEC = 0.50`, `OTS_SEC = 0.55`, `IRIS_SEC = 0.58`, `FLASH_SEC = 0.38`, `WORD_FADE_SEC = 0.16`, `WHIP_SEC = 0.36`, `WHIP_SNAP_SEC = 0.36`, `WHIP_CINEMATIC_SEC = 0.77` (`23f @ 30fps`), `SLAM_MEDIUM = 1.65` (`3nccz`), `SLAM_DRAMATIC = 2.88` (`fares_ref_1_niqab S04`), `ZOOM_EPIC_DOLLY = 4.35` (`fares_ref_3_mosques S03` cumulative Z-dolly), `IMPULSE_BUMP_FRAMES_30 = 8` (`~0.267s`), `RACK_FOCUS_BLUR_PX = 16` (`>11×` DoF bokeh drop), `FADE_TO_BLACK_SEC = 0.733` (`22f @ 30fps`), `FADE_TO_BLACK_FAST_SEC = 0.667` (`20f @ 30fps`, `fares_ref_3_mosques S11`), `BOTTOM_FEATHER_DEFAULT_PCT = 22`, `SELF_GLOW_BLUR_PX = 50`, `SILHOUETTE_STROBE_SEC = 0.15`, `MAX_CAM_BLUR = 7`.
  - Types & helpers: `CameraPose`, `CameraZoomKeyframe`, `CameraImpulseBump`, `CamTrackPoint`, `CamTrackSample`, `CharacterShadowMode`, `ParallaxOrb`, `CameraStation`, `ArToken`, `EnToken`, `QuranWord`, `InfoCardItem`, `SfxCue`, `prog`, `lerp`, `band`.
- **`Typography.tsx`**: `PerWordBlurText` (primary Arabic-first punch typography), `KineticTrackText` (with opt-in `blurFromPx`, `skewXDeg`, `bloomGlow`, `glowColor`), `QuranCard` (borderless warm cream — **locked & untouched**), `SideEditorialCallout`, `BehindHeroText`, `HorizontalInfoCards`, `StackedEmphasisList`, and `ConnectedBilingualBlock` (legacy / opt-in only when English subtitles are explicitly requested).
- **`CameraAndTransitions.tsx`**: `CameraZoom` (primary bold zoom rig with opt-in `impulseBumps` & `impulseId`), `AxisWhipSwap` (`42px` directional blur + optional `flashCardColor` and `flashCardFrames`), `DirectionalBlurFilter`, `ZoomLanding`, `CameraImpulseBumps`, `SilhouetteMatchCut`, `VerticalCollapseWipe` (`preset?: "topDown" | "midline"`), `CrimsonMoodLayer`, `CircularIrisWipe`, `LightFlashReveal`, `OverTheShoulderHero`, `ProhibitionStamp` (`"filled" | "outlined" | "classic" | "glossy3d"` + optional `slamFromScale` / slam-frame physics), `PopAsset` (with optional `fromX`, `fromY`, `blurStrength`, `shadowMode?: "glow" | "directional" | "none"`, `bottomFeatherPct`, and `selfGlowBlurPx`), `resolveCharacterShadow`, `evalCamTrackRelative`. *(Legacy / opt-in compatibility: `LivingCamera3D`, `LivingCamera2D`, `OpenWorldCanvas`, `AmbientParallaxLayer`.)*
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
