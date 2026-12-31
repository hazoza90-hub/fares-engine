# FORENSIC REVERSE ENGINEERING PROTOCOL (Fares Engine)

> **Purpose:** Strictly eliminate guesswork, shortcuts, and "lazy sticker" approximations when reverse-engineering a reference video into permanent, reusable engine code inside `Rule and Engine My Style/video-engine/src/engine/`.
>
> **Applies to:** EVERY AI agent (Antigravity, Helium, Claude, ChatGPT, Codex, Gemini) analyzing a reference video for Fares Engine. **Zero exceptions.**

---

## The 6 Ironclad Laws (Zero-Shortcut Enforcement)

### Law 1 — Dense Frame Sampling (NEVER Guess from Sparse Stills)
You are **STRICTLY FORBIDDEN** from analyzing a reference video using 5–10 random frames or summarizing it from memory.
- **Pass 1 — Baseline Timeline Contact Sheets:** Extract frames across the entire target clip at **`2–4 fps`** with exact **timestamp (`SS.mmm`) and frame number (`fNNNN`)** burned cleanly into a top corner via FFmpeg `drawtext`.
- **Pass 2 — High-Speed Transition & Motion Forensics:** For **EVERY** scene transition, camera whip/swoop, 3D tilt, scale morph, or fast prop entrance discovered in Pass 1, extract **`10–15 fps`** (every `66–100 ms`) across the full motion window (`start - 0.15s` to `end + 0.15s`).
- **Pass 3 — Audio & Beat Sync Mapping:** Extract audio waveform/onset peaks (SFX hits, whooshes, speech emphasis timestamps) so every visual impulse is tied to an exact audio beat.

### Law 2 — Mathematical Measurement Over Vague Adjectives
Words like *"smooth"*, *"fast"*, *"nice 3D"*, or *"pops in"* are **BANNED** unless backed by measured numbers:
- **Motion Duration:** Exact start frame, peak-velocity frame(s), settle frame, total duration in **frames AND milliseconds** (`e.g., 14f @ 30fps = 467ms`).
- **Velocity Curve Profile:** Measure frame-to-frame displacement/scale deltas across the dense frames to classify the exact curve:
  - `Heavy Ease-Out` (fast launch → long smooth deceleration, `0%` overshoot)
  - `Snap Spring` (`~4–8%` overshoot → quick settle)
  - `Whip / Exponential In-Out` (slow → violent mid-frame blur → soft catch)
  - `Linear / Constant Drift` (e.g., background parallax or slow zoom creep)
- **Screen-Space Geometry (% of Canvas):** Measure character height (% of frame height), subject X/Y anchor (%), text Y-band & font-size ratio, margin clearance (%), shadow offset/blur, and background DoF blur radius (`px`).

### Law 3 — World, Camera & 3D Forensics (`World & Camera Audit`)
For every single shot and every single transition between Shot `N` and Shot `N+1`, you MUST document:
1. **Transition Mechanism:** Connected 2D/3D Open-World pan? Zoom-Through? Whip-Pan? Directional Wipe? Circular Iris? Hard Match-Cut? Scale-Morph?
2. **Camera Transform Trajectory:** Exact X/Y pan direction & distance, Z-dolly / scale factor (`e.g., 1.00 → 1.18`), and 3D rotation (`rotateX` pitch, `rotateY` yaw, `rotateZ` roll/bank degrees).
3. **Depth Stratification (Parallax Layers):** List every Z-layer independently (Far BG / Atmospheric Motes / Behind-Subject Text / Midground Props / Hero Character / Foreground OTS / Screen-Space UI) and measure relative parallax speed ratios.
4. **Optical Effects:** Presence and intensity of directional motion blur during whips, depth-of-field blur (`blur(Xpx)`), vignette shift, radial glow/rim light, film grain, and background color grading shifts.

### Law 4 — Character Weight, Pose & Prop Physics Audit
Never treat characters or props as generic static PNGs:
- **Character Weight & Entrance:** Does the character slide in with heavy friction, rise from below, fade-scale, or already stand in the world?
- **Character Continuity & Context Outfit:** Verify whether the character is the Narrator or a Story Character, whether their outfit matches the story context, and whether pose swaps or separate limb/head micro-motions occur.
- **Prop-Specific Physics:** Document how each prop moves according to its physical nature (heavy settle for structures/furniture, pendulum sway for hanging objects, calm float for spiritual/light symbols, reactive shrink/push/open synced to speech).

### Law 5 — Zero-Skip Gate (Mandatory Sign-Off Before Cloning Code)
You are **STRICTLY FORBIDDEN** from writing clone composition code or generating assets until:
1. You complete the **Full Forensic Spec Sheet** (saved to `cache/forensics/<video_slug>/FORENSIC_SPEC.md`) covering **100% of shots and transitions** in the target clip with zero skipped seconds.
2. You produce a **Gap Analysis Table (`Reference vs. Current Fares Engine`)** explicitly listing every missing physics preset, transition primitive, camera behavior, blur/lighting effect, or layout component that must be built permanently into `src/engine/`.
3. The user reviews and approves the Forensic Spec Sheet (unless the user explicitly instructs to proceed straight to engine upgrade + side-by-side build).

### Law 6 — Side-by-Side Truth Verification (`A/B Diff Audit`)
Never claim *"it matches"* without visual proof:
1. **Engine-First Implementation:** Every newly discovered transition, easing curve, 3D camera move, or lighting/blur technique MUST be implemented as a **reusable permanent primitive** inside `video-engine/src/engine/` — NEVER hacked as one-off inline math only inside a single video file.
2. **Side-by-Side Comparison Render (`MP4`):** Render a synchronized **Split-Screen Comparison MP4** (Left: Original Reference Video | Right: Fares Engine Clone, exact same FPS and frame-aligned timestamps) using FFmpeg `hstack`.
3. **Frame-Matched A/B Stills:** Extract matched A/B comparison frames at key beats and mid-transition frames (`50%` through whips/swoops/morphs), inspect every pair with your own eyes, and list **every remaining difference honestly** until fixed.

---

### Law 7 — Automated Motion-Energy Continuity Audit (Zero Dead Frames)
Inspecting static A/B stills is **NOT ENOUGH** — a still photo can look identical while the frames around it are dead static.
- Before delivering ANY Side-by-Side comparison MP4, run an automated Python **Motion-Energy Audit** comparing frame-to-frame pixel/optical motion energy between Original and Clone across **every `0.5-second` window** of the video.
- If the Original has active motion (`zoom`, `pan`, `drift`, or prop movement) in ANY `0.5s` window while the Clone is frozen/static (`energy ≈ 0`), the audit **MUST FAIL** and report the exact timestamp window so it is fixed BEFORE delivery.

### Law 8 — Per-Beat Character Gaze, Pose & Parent-Child Anchoring Audit
Never assume a character has only 1–2 poses for the whole video, and never detach props that belong to a character:
- **Per-Beat Gaze & Pose Matrix:** Audit the character's exact **head/body facing (`left / right / center / up / down / bowed`)** on **EVERY spoken clause** (e.g., looking left at Comment #1 → right at Comment #2 → up at Comment #3; looking right on *"سواء تحجبت"* → left on *"أو لا"*).
- **Parent-Child Spatial Anchoring:** Whenever an accessory or UI element belongs to a character (e.g., a thought bubble attached to a character's head), lock it inside the **same parent transform group** as the character so it NEVER drifts away or separates during camera pans/zooms.

### Law 9 — Per-Frame Affine Camera Tracking (`scripts/extract_camera_track.py` Mandatory!)
Never measure only shot start/end, and **NEVER rely on bounding-box size estimates** (which get fooled by screen-edge clipping and drastically undershoot bold zoom-ins!).
- **Mandatory Tool:** Run `python scripts/extract_camera_track.py <video_path> <out_json> [--shots "0-104,105-211,..."]` on **EVERY** reference video to perform true **per-frame `f -> f+1` similarity/affine tracking** (OpenCV `estimateAffinePartial2D` / optical flow when `cv2` is installed, or NumPy/SciPy log-polar + phase correlation / gradient-based Lucas-Kanade affine registration when `cv2` is absent).
- Record exact cumulative `scale[f]`, `tx[f]`, `ty[f]`, per-frame velocities (`dScale`, `dTx`, `dTy`), and confidence/inlier score for **EVERY frame** inside every shot segment so compound mid-shot arcs (e.g., `Zoom-In → Hold → Zoom-Out → Focus-on-Text`), zoom boldness, and exponential deceleration match frame-for-frame.

---

## Mandatory Forensic Spec Sheet Template

Save each video's dissection as `cache/forensics/<video_slug>/FORENSIC_SPEC.md`:

```markdown
# Forensic Spec Sheet — <Video Name>
- **Source Path:** `<path>`
- **Specs:** `<WxH>`, `<FPS> fps`, `<Duration>s`, `<Total Frames> frames`
- **Target Dissection Range:** `<start>s -> <end>s`

## 1. Global Visual DNA
- Color palette (exact sampled hex codes: BG, accents, highlights, shadows)
- Typography hierarchy (Arabic font weight/size ratio, English sub-label ratio, shadow/glow)
- Lighting & atmosphere (grain, vignette, rim lights, floating particles, DoF blur)
- Audio/SFX rhythm (whoosh timings, hits, risers, music/silence)

## 2. Shot-by-Shot & Transition Table (Zero Skipped Seconds)
| Shot | Time (`s`) | Frames | Duration | Visual Composition & Geometry (%) | Camera / 3D Transform | Character & Prop Physics | Transition Out (Type, Frames, Peak Velocity, Blur) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |

## 3. Dense Transition Breakdowns (10–15 fps Forensics)
- **Transition T1 (`SS.mmm -> SS.mmm`, `Nf`):** frame-by-frame curve, overshoot, motion blur, layer parallax lag.
- ...

## 4. Gap Analysis: Reference vs. Current Fares Engine (`src/engine/`)
| Feature / Technique Observed | Current Fares Engine Status | Permanent Engine Module to Add/Upgrade |
| :--- | :--- | :--- |

## 5. Required Assets & Motion Primitives for 1:1 Clone
- Reusable existing assets vs. new assets needed
- Exact new `src/engine/` primitives to build before cloning
```

---

## Automated Anti-Shortcut Self-Check (Run Before Reporting Complete)
Before delivering any forensic analysis or clone, verify ALL boxes are checked:
- [ ] Pass 1 baseline frames (`2–4 fps`) extracted and inspected across 100% of the target range.
- [ ] Pass 2 dense frames (`10–15 fps`) extracted and inspected for **every** transition and fast movement.
- [ ] Every motion has measured frame count, millisecond duration, and curve classification (zero vague adjectives).
- [ ] Every Z-layer and camera axis (`X, Y, Z/scale, rotateX/Y/Z, blur`) documented.
- [ ] Gap Analysis maps every missing feature directly to permanent `src/engine/` upgrades.
- [ ] Side-by-Side `hstack` comparison MP4 rendered and frame-matched A/B stills visually inspected.
- [ ] **Law 7 Motion-Energy Audit passed:** zero `0.5s` windows where Original moves/zooms while Clone is static.
- [ ] **Law 8 Gaze/Pose & Parent-Child Anchoring verified:** every spoken beat's head direction & character-attached props (`thought bubbles`, etc.) locked cleanly.
- [ ] **Law 9 Per-Frame Affine Camera Tracking verified:** `scripts/extract_camera_track.py` executed on the reference video; cumulative `scale[f]`, `tx[f]`, `ty[f]` curves captured with zero bounding-box clipping bias.
- [ ] **GitHub Push Rule respected:** ZERO `git push` unless explicitly ordered by the user.
