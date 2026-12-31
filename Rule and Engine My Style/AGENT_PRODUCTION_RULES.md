# Agent Production Rules (`AGENT_PRODUCTION_RULES`)

> **Single Source of Truth:** All visual, palette, art-style, framing, typography, pacing, and audio rules live in [`../CHANNEL_STYLE_BIBLE.md`](../CHANNEL_STYLE_BIBLE.md). Do not duplicate or override them here.
> All relative paths below start from: `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\Rule and Engine My Style\video-engine\`

## 8-Step Production Pipeline

1. **Read the Bible:** Read root `CHANNEL_STYLE_BIBLE.md` completely before planning, generating assets, or writing code.
2. **Prepare Audio & Word Timestamps:** Smart silence trim (`>0.35s` under `-35 dB`, keeping `0.15s` breath; `--no-trim-silence` to disable) + 2-pass `-14.0 LUFS` (`48kHz` stereo) + Whisper word-level JSON:
   ```powershell
   python scripts/prepare_audio.py "<input_audio>" "public/audio/<slug>.wav" "public/audio/<slug>_timestamps.json"
   ```
3. **Beat Sheet & Asset Audit:** Break the script into meaningful phrase beats (actions, pose/gaze swaps, isolated props, metaphors, solemn/Quran holds). Source assets in order:
   - Reuse from `Assets/shared/{hero,characters,icons,scenes,logos_docs,branding}/`
   - Real transparent logos/docs/pages → `Assets/shared/logos_docs/`
   - AI-generated 2D faceless art on solid `#00FFFF` cyan (raw archives stay in `Assets/videos/<slug>/raw_flow/`)
   - If generation is blocked/rate-limited, give the user ready-to-paste prompts matching the Bible's brief.
4. **Cut Out `#00FFFF` into `Assets/shared/`:** Use `--fix-steam` for glass/steam objects and visually verify zero cyan halos and 100% faceless output:
   ```powershell
   python scripts/cutout_png.py "<raw_img>" "..\..\Assets\shared\<bucket>\<name>.png"
   python scripts/cutout_png.py --fix-steam "<raw_img>" "..\..\Assets\shared\<bucket>\<name>.png"
   ```
5. **Measure Blank AI Surfaces:** Before placing Arabic text in code over any AI sign/tag/book, measure pixel % coordinates and check a QA still:
   ```powershell
   python scripts/measure_surface.py "<png_path>" --max-y-ratio 0.35
   ```
6. **Sync Assets to `public/`:** Preserves `public/audio/`; never copies raw `.jpg` files:
   ```powershell
   python scripts/sync_assets.py           # shared library + pro_sfx
   python scripts/sync_assets.py --clean   # clean public/assets/ first
   python scripts/sync_assets.py <slug>    # optional per-video PNG overlay
   ```
7. **Compose in `src/videos/`:** Create `src/videos/<VideoName>.tsx`, import **only** from `../engine`, and register in `src/Root.tsx`. Keep `CornerSpotlightBackdrop` strictly **outside** every whip/blur wrapper, and overlap every `AxisWhipSwap` (`9–24f @ 30fps` / `18–48f @ 60fps` same axis).
8. **Verify, Render & Deliver:**
   ```powershell
   npx tsc --noEmit

   # QA still (verify text placement, framing & overlaps)
   .\scripts\render_video.ps1 -CompId <CompId> -StillFrame <frame>

   # Fast Draft (486x864 @ 30fps, --scale=0.45, JPEG ultrafast)
   .\scripts\render_video.ps1 -CompId <CompId30fps> -Draft

   # Frame-range clip preview
   .\scripts\render_video.ps1 -CompId <CompId> -Frames "1200-1800" -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<clip>.mp4"

   # Single-scene patch onto existing final MP4 (full res/fps, ffmpeg splice)
   .\scripts\render_video.ps1 -CompId <CompId> -Frames "1200-1800" -PatchBaseVideo "<old_final>.mp4" -OutPath "<new_final>.mp4"

   # Final Master (1080x1920 @ 60fps PNG)
   .\scripts\render_video.ps1 -CompId <CompId> -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<NN_slug>\<name>.mp4"
   ```
   Inspect frames across the full rendered MP4 (opening, transitions, printed surfaces, ending). Move approved Final Master into `my style videos/<NN_slug>/` and delete loose drafts/previews from `my style videos/` root.

## Hard Bans
1. **No off-brand full-bleed rooms** — isolated studio stage only (`blue`/`charcoal`/`crimsonStudio`/`white` are benchmark-only).
2. **No `0f`-overlap whips** — every `AxisWhipSwap` must overlap `9–24f @ 30fps` (`18–48f @ 60fps`) on the same axis.
3. **No persistent backdrop inside whip/blur wrappers** — `CornerSpotlightBackdrop` stays outside.
4. **No music or chimes** — voiceover `-14.0 LUFS` + subtle organic SFX (`0.18–0.28`) only.
5. **No `QuranCard` borders** — 100% borderless Warm Cream, zero frames or hand pointers.
6. **No SaaS widgets or gauges** — no progress bars, percentage rings, meters, HUD timelines, or corporate checklists.
7. **No raw `.jpg` in `Assets/shared/`** — keep raw images strictly in `Assets/videos/<slug>/raw_flow/`.
8. **No `git push` without explicit user approval** — never auto-push to GitHub.
