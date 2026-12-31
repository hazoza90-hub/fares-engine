# NON-NEGOTIABLE IDENTITY ANCHOR — «الدعوة إلى الله / CALLING TO ALLAH»
**Canvas:** ALWAYS an isolated studio stage (`CornerSpotlightBackdrop`). **NEVER** generic full-bleed bright beige/blue architectural rooms or stock interior scenes.

> **Single Source of Truth:** Read this file + [`Rule and Engine My Style/AGENT_PRODUCTION_RULES.md`](Rule%20and%20Engine%20My%20Style/AGENT_PRODUCTION_RULES.md) before every video.

## 1. Locked Brand Palette (`tokens.ts` Canonical Hexes)
- **Primary Dark — Dark Espresso:** `radial-gradient(circle at 50% 42%, #442B1D 0%, #2C1B12 58%, #21140D 100%)`
- **Warning / Negation — Crimson-Espresso:** `radial-gradient(circle at 50% 42%, #6E1616 0%, #3A0B0B 58%, #1B0505 100%)`
- **Quran / Hadith / Explanation Light — Warm Cream (100% borderless):** `radial-gradient(circle at 50% 42%, #F4EEE4 0%, #E7DFD2 62%, #DCD2C3 100%)` · dark text `#2A1910` · bronze accent `#9A5B22` · translation `#8A5A36` · zero borders, frames, or hand pointers.
- **Text on Dark:** Cream white `#FAF5EE` · keyword **Gold/Sand** `#F5D8A8` glow · negation `#D23434`.
- **Quarantined Benchmark Modes (`CornerSpotlightBackdrop`):** `blue`, `charcoal`, `crimsonStudio`, and `white` are **BENCHMARK-ONLY / EXPLICIT USER REQUEST ONLY** — never default for channel videos.

## 2. Art Style & Characters
- **100% Faceless** (zero eyes, brows, nose, or mouth) 2D flat-cel editorial vector illustrations with bold clean ink outlines.
- **Cut Out & Isolated:** Generate every character, prop, icon, and isolated set piece on flat `#00FFFF` cyan and remove background via `cutout_png.py` (`--fix-steam` for glass/steam) before syncing. Save ready PNGs in `Assets/shared/{hero,characters,icons,scenes,logos_docs,branding}/`.
- **Recurring Narrator (`hero_*`):** Arab young man in cream thobe `#EFE7DA` + open dark-espresso vest + bronze trim, wavy dark brown hair, neat beard, brown sandals. Dialogue foil: olive-shirt friend (`friend_olive_*`).
- **Real Assets First:** Use real transparent logos/documents/pages (`logos_docs/`) when citing real entities. Print Arabic typography in code (never baked into AI images); measure blank AI sign/book surfaces with `measure_surface.py`.
- **No Boxes or Raw JPGs:** Icons/logos float freely without bordered boxes. Never place raw `.jpg` files in `Assets/shared/`.

## 3. Unified Framing & Kinetic Arabic-First Typography
- **ONE Unified Framing Rule:** Frame the subject close and confident (`55–75%` frame height, natural waist/mid-calf crop) with clean headroom for kinetic Arabic typography. Allow wider starts (`35–45%`) **ONLY** when pushing into a reveal.
- **Typography:**
  - Primary punch words: `IBM Plex Sans Arabic` Bold (`76–108px`, `1–4` bold words per beat via `PerWordBlurText` / `KineticTrackText`) placed close to the subject's head/shoulder/hand — one active beat at a time, zero overlap, no ceiling clutter.
  - Quran / Hadith / Tafsir: `Amiri` on full-screen borderless Warm Cream (`QuranCard`).
  - English (`Inter`): **opt-in only** when explicitly requested.
- **Zero Redundancy:** When Arabic is already printed on a card/document/sign, focus camera directly on it without duplicating the same text above it.

## 4. Unified Pacing & Editing Grammar (Menu, Not Dogma)
- **Beat-Driven Pacing:** Trigger a meaningful visual change (pose/gaze swap, prop reveal, polarity shift, or camera move) on each meaningful spoken phrase. Solemn/Quran holds of `2–4s` are allowed. Avoid static hero + single-icon templates lasting past `~3s` and zero SaaS widgets/gauges/HUD bars.
- **Fares Grammar (ALL allowed when the beat demands them — NEVER ban cuts dogmatically):**
  - Intentional hard cuts (with `3–4f` deblur settle or audio-beat hit)
  - Instant polarity flips (`espresso ↔ crimson ↔ cream`)
  - `1f` `WhiteCardFlashWipe`
  - `SilhouetteMatchCut`
  - `ZoomLanding` (`1.65–2.88×`, `ZOOM_EPIC_DOLLY = 4.35` when earned)
  - `RadialZoomThroughCut`
  - `PixelMosaicWipe` / `PixelSlitPortalReveal`
  - `RackFocusBackdrop` (`16px` DoF blur)
  - `CircularIrisWipe` (`0.58s`, ideal for Warm Cream Quran transitions)
- **Mandatory Whip Overlap Rule:** Whenever using `AxisWhipSwap` (directional whip), outgoing and incoming shots **MUST overlap by `9–24f @ 30fps` (`18–48f @ 60fps`) on the same axis**, and `CornerSpotlightBackdrop` **MUST stay strictly OUTSIDE every whip/blur wrapper**.
- **Curves:** `heavyEaseOut (0.16, 1, 0.30, 1)`, `whipExp (0.76, 0, 0.24, 1)`, `CINEMA_EASE (0.22, 1, 0.36, 1)`, `midSmooth (0.38, 0, 0.28, 1)`. Zero idle random camera wobble.

## 5. Audio, Output & Branding
- **Audio:** Voiceover normalized to **`-14.0 LUFS`**, `48kHz` stereo (smart silence trim via `prepare_audio.py`). **ZERO music / chimes.** Subtle organic SFX only (`0.18–0.28` volume) from `sound Effect/pro_sfx/`.
- **Output Specs:** `1080×1920` (9:16), `H.264` (`yuv420p`).
  - **Final Masters:** `1080×1920 @ 60fps PNG` → `my style videos/<NN_slug>/`
  - **Fast Drafts:** `486×864 @ 30fps` (`--scale=0.45`, JPEG ultrafast) → root `my style videos/` (delete after approval)
- **Official Branding (`Assets/shared/branding/`):** `channel_logo_square_1x1.png`, `channel_logo_circle.png`, `channel_banner_16x9.png`.

## 6. ChatGPT / External Scriptwriter Brand Brief (Copy-Paste)
```text
BRAND BRIEF — «الدعوة إلى الله / CALLING TO ALLAH» (Fares Engine)
Format: 9:16 vertical Arabic Da'wah reel (1080x1920, 60fps). Voiceover only (-14 LUFS). ZERO music or chimes; subtle organic SFX only (whoosh, air swipe, wood pop, boom).

VISUAL WORLD (NON-NEGOTIABLE):
- ALWAYS an isolated studio stage with smooth radial spotlight gradients — NEVER full-bleed beige/blue rooms, apartments, corridors, or stock interior scenes.
- Primary Dark: Dark Espresso (#442B1D -> #2C1B12 -> #21140D).
- Warning / Negation: Crimson-Espresso (#6E1616 -> #3A0B0B -> #1B0505).
- Quran / Hadith / Explanation: Warm Cream (#F4EEE4 -> #E7DFD2 -> #DCD2C3), 100% borderless, text #2A1910, bronze highlight #9A5B22.
- Text on Dark: Cream white #FAF5EE, keyword Gold/Sand #F5D8A8 glow, negation #D23434.

ART STYLE & ASSETS:
- 100% FACELESS (zero eyes, brows, nose, mouth) 2D flat-cel editorial vector illustrations with bold clean ink outlines.
- Every character/prop/icon is drawn ISOLATED on a solid #00FFFF cyan background for cutout (no rooms, no text baked into images).
- Recurring narrator: Arab young man in cream thobe (#EFE7DA), open dark-espresso vest, bronze trim, dark wavy hair, neat beard.

STORYBOARDING RULES:
- Break script into meaningful spoken-phrase beats (solemn/Quran holds 2-4s allowed).
- Describe concrete actions, pose/gaze swaps, isolated props, real docs/logos, and visual metaphors — NO lazy "narrator + 1 static icon", NO dashboards/gauges/HUD bars.
- Framing: Subject 55-75% frame height (natural waist/mid-calf crop) with room for 1-4 BIG bold Arabic punch words (76-108px) beside the subject.
- Allowed transitions: intentional hard cuts, polarity flips, 1f white flash wipe, silhouette match cut, zoom landing, radial zoom cut, pixel wipe, rack-focus blur, iris wipe (Quran), and overlapping directional whip swaps (9-24f @ 30fps same axis).
```
