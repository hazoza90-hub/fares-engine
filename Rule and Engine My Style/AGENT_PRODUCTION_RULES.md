# دليل إنتاج الفيديوهات الإلزامي للوكلاء والمونتيرين (`AGENT_PRODUCTION_RULES`)

> **تنبيه صارم:** هذا الدليل ملزم في بداية **كل مشروع فيديو جديد** بدون استثناء. جميع المسارات النسبية أدناه تبدأ من:
> `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\Rule and Engine My Style\video-engine\`

> **قاعدة الدفع إلى GitHub (`GitHub Push Rule` — دائمة وإلزامية):** NEVER run `git push` or push updates to GitHub automatically; ONLY push when explicitly ordered by the user. (ممنوع تماماً تنفيذ `git push` أو رفع أي تحديثات إلى GitHub تلقائياً؛ الرفع مسموح فقط بأمر صريح من المستخدم.)

---

## خطوات الإنتاج الـ 8 الإلزامية (بالترتيب)

### 1) قراءة دستور الهوية بالكامل
* اقرأ `CHANNEL_STYLE_BIBLE.md` كاملاً قبل أي تخطيط أو توليد أصول أو كتابة كود.
* تأكد من حفظ القيم المغلقة:
  * الألوان: إسبريسو غامق، Crimson-Espresso، كريمي دافئ `#F4EEE4`، ذهبي `#F5D8A8`، قرمزي `#D23434`.
  * الفيزياء والكاميرا والتأطير الجريء (**Bold Fares Cinema Framing & Camera Law**):
    * **التأطير:** الشخصية + النصوص الحركية معاً تحتل **`70–88%` من الكادر**، والشخصيات مؤطّرة قريباً وحميمياً (مقصوصة بشكل طبيعي عند منتصف الساق أو الخصر `mid-calf / waist`).
    * **الزوم الجريء والانتقالات:** `CameraZoom` جريء **`1.5×–4.35×`** (`ZOOM_EPIC_DOLLY = 4.35`، `SLAM_DRAMATIC = 2.88`، `SLAM_MEDIUM = 1.65`)، `WHIP_SNAP_SEC = 0.36`، `WHIP_CINEMATIC_SEC = 0.77` (`23f @ 30fps`)، `DirectionalBlurFilter` اتجاهي حتى **`42px`** داخل `AxisWhipSwap`، `IMPULSE_BUMP_FRAMES_30 = 8` (`CameraImpulseBumps`)، `RACK_FOCUS_BLUR_PX = 16`، `OTS_SEC = 0.55`، `IRIS_SEC = 0.58`، `FLASH_SEC = 0.38`، `FADE_TO_BLACK_SEC = 0.733` (`FADE_TO_BLACK_FAST_SEC = 0.667`).
    * **الخلفية:** `CornerSpotlightBackdrop` النظيفة (صفر `dot-grid`/كرات صاخبة افتراضياً). *(تُحفظ `LivingCamera3D` و`LivingCamera2D` و`OpenWorldCanvas` و`AmbientParallaxLayer` كـ legacy/opt-in فقط).*
  * الهوية الرسمية المعتمدة للقناة: **«الدعوة إلى الله / CALLING TO ALLAH»** بأصولها النهائية داخل `Assets\shared\branding\` (`channel_logo_square_1x1.png`, `channel_logo_circle.png`, `channel_banner_16x9.png`).
  * الإخراج: `1080×1920` (9:16)، **`60fps`**، `H.264` (`yuv420p`)، `-14.0 LUFS` (`48000 Hz` Stereo).

### 2) تجهيز الصوت واستخراج التوقيتات الدقيقة بالكلمة
* شغّل السكربت:
  ```powershell
  python scripts/prepare_audio.py "<input_audio>" "public/audio/<video_slug>.wav" "public/audio/<video_slug>_timestamps.json"
  ```
* يقوم السكربت بعمل:
  * **قاعدة قص السكتات الذكي بالـ `FFmpeg` (`Smart Silence Trimming`):** يُشغّل أوتوماتيكياً داخل `scripts/prepare_audio.py` قبل معادلة `-14.0 LUFS` واستخراج توقيتات Whisper: إزالة الصمت في البداية والنهاية بالكامل، وقص السكتات الداخلية الأطول من `0.35s` (تحت `-35 dB`) مع إبقاء `0.15s` كنَفس طبيعي للحفاظ على الوقفات الدرامية بدون تقطيع آلي (`stop_silence=0.15` في FFmpeg 8، مع خيار `--no-trim-silence` للتعطيل عند الحاجة فقط).
  * معايرة **2-pass** إلى **`-14.0 LUFS`** (`48000 Hz` Stereo `pcm_s16le`) على الصوت المقصوص.
  * تفريغ صوتي عبر `faster-whisper` باستخدام مصفوفة `numpy` 16kHz float32 مباشرة (لتفادي خطأ PyAV على Python 3.14) على الـ WAV النهائي المقصوص والمعادل.
* لا تُقدّر توقيتات الكلمات بالتخمين أبداً — اعتمد على ملف الـ JSON الناتج.

### 3) تحليل السكريبت Beat-by-Beat وتصميم اللقطات السينمائية وتدقيق الـ Assets
* اقرأ/اسمع السكريبت كاملاً وقسّمه إلى لقطات ومشاهد سينمائية جريئة (`Scenes / Shots`) متتابعة بإيقاع سريع وحاد (**صفر فراغ أسود**، وتأطير قريب يملأ **`70–88%`** من الكادر).
* **قانون السرد السينمائي الصافي لحظة بلحظة (`Pure Fares Cinema Storytelling Law` — إلزامي قبل الأصول والكود):**
  * **Zero "Lazy Noun-Sticker" Scenes (Anti-Template Law):** ممنوع تماماً الاعتماد على القالب الكسول `[Hero on right + 1 literal static icon on left + caption on top]` ثابتاً لمدة `5–8s` بينما الكاميرا فقط تعمل Zoom.
  * **Mandatory Second-by-Second Director Beat Sheet (`1–2s` Micro-Beats):** قبل توليد أي Assets أو كتابة كود Remotion، قسّم كل مشهد إلى نبضات **`1–2 second`** بحيث تضيف **كل نبضة** فعلاً بصرياً متعمداً (action / transformation / comparison / cause-and-effect / reveal) متزامناً مع الكلمات المنطوقة بالضبط. لا يُسمح ببقاء أي كادر ثابت بصرياً لأكثر من **`~2 seconds`** دون تقدّم بصري ذي معنى.
  * **Pure Fares Cinema Storytelling (Zero Dashboard/SaaS Widgets):** عبّر عن *العاطفة والتباين الدرامي* عبر **التأطير الحميمي للشخصيات، تبديل الوضعيات واتجاهات النظر (`CharacterPoseSwap` + `flipX`)، التايبوجرافي العربي الضخم الحركي (`PerWordBlurText`)، تحوّلات الإضاءة والسبوتلايت (`CornerSpotlightBackdrop`)، عزل العمق البصري (`RackFocusBackdrop`)، والميتافور البصري النظيف** (`ThoughtBubblePop`، `DocumentHighlightCard`، `PortraitQuoteSwapCard`، `HorizonStackReveal`). **ممنوع نهائياً (BANNED):** أشرطة التقدّم (Dashboard progress bars)، الحلقات الدائرية للنسب المئوية (circular percentage rings)، العدّادات والمؤشرات الرقمية، الخطوط الزمنية بشكل HUD، قوائم التحقق الشركاتية، وودجات SaaS السفلية!
  * **Subtle Alive Motion on Characters & Props:** امنح الشخصيات والعناصر الأساسية حركة عضوية ناعمة ومدروسة (تنفّس خفيف، ميل/تأكيد مقياس تفاعلي مع النبرات المنطوقة، وتبديل حاد للنظرات والوضعيات عبر `CharacterPoseSwap` + `flipX`) حتى تبدو المشاهد مُخرجة سينمائياً وحيّة لا ملصقات صلبة ولا واجهات PowerPoint.
* **إيقاع بصري وكاميرا سينمائية جريئة إلزامية:** حدث بصري جديد + حركة كاميرا مقصودة كل **`2–3s`** عبر **`CameraZoom` الجريء (`1.5×–4.35×`)** و`ZoomLanding` و`CameraImpulseBumps` و`AxisWhipSwap` (`WHIP_SNAP_SEC = 0.36s` / `WHIP_CINEMATIC_SEC = 0.77s` مع `42px` `DirectionalBlurFilter`) — **ممنوع** الزوم الخجول أو البطيء الميت (`1.00 → 1.16` أو حصر الزوم تحت `1.62x`)!
* **قاعدة الزوم المستمر الحيّ بدون انجراف (`Continuous Alive Zoom Creep — Zoom Only, Zero Drift`):** في لحظات الثبات القصيرة بين الحركات، تواصل الكاميرا تقريبًا ناعمًا مستمرًا في الـ `scale` فقط، **وممنوع إضافة انجراف X/Y مستمر أثناء الثبات (`Zero Hold Drift`)**.
* **قانون تعدد الوضعيات والأصول الدقيقة بلا حدّ أقصى (`Unlimited Poses & Assets Law — Anti-Laziness Asset Rule` — إلزامي):**
  * **NEVER** artificially cap character poses or custom assets to 1–2 reused PNGs! Analyze every script **clause-by-clause** and request as many distinct poses, expressions/gaze directions, context-accurate outfits, or bespoke props as needed — providing ready-to-copy **Gemini Nano Banana** prompts for the user whenever needed — so every single beat lands at peak quality.
* **أولوية جلب الأصول (بدون استسهال أو رسم مباني بدائية بالكود):**
  1. إعادة الاستخدام أولاً من المكتبة الموحّدة `Assets\shared\{hero,characters,icons,scenes,logos_docs,branding}\`.
  2. البحث على الإنترنت عن اللوجوهات والوثائق والمقالات الحقيقية الشفافة (وحفظها كـ `.png` في `Assets\shared\logos_docs\`).
  3. التوليد بـ `image-generator` (Nano Banana) على خلفية `#00FFFF` بأسلوب القناة (2D نظيف، خطوط حبر سوداء واضحة، 100% Faceless) مع حفظ الملف الخام في `Assets\videos\<video_slug>\raw_flow\`.
  4. عند تعذّر السيرفر (429/503) أو عدم توفر الأصل: التوقف فوراً وتقديم برومبتات جاهزة Copy-Paste للمستخدم لـ Google Flow بدقة 2K.

### 4) تفريغ الخلفية السماوية `#00FFFF` وحفظ الـ PNG المفرّغ مباشرة في `Assets\shared\`
* شغّل (مع الحفاظ على الملف الخام داخل `Assets\videos\<video_slug>\raw_flow\` فقط كأرشيف):
  ```powershell
  python scripts/cutout_png.py "<raw_img>" "..\..\Assets\shared\icons\<name>.png"
  ```
  *(استخدم `icons\` أو `scenes\` أو `characters\` أو `hero\` أو `logos_docs\` أو `branding\` حسب نوع الأصل ليصبح متاحاً فوراً لجميع الفيديوهات المستقبلية).*
* للأصول التي تحتوي **بخاراً أو زجاجاً شفافاً**، أضف `--fix-steam` إلزامياً:
  ```powershell
  python scripts/cutout_png.py --fix-steam "<raw_img>" "<dst_png>"
  ```
* **فحص بصري إلزامي:** افتح كل PNG مفرّغ وتحقق من:
  * نظافة الحواف (صفر هالة سماوية/cyan halo).
  * تحوّل البخار/الزجاج إلى كريمي دافئ ناعم `#F4EEE4`.
  * عدم وجود أي ملامح وجه (`100% Faceless`).

### 5) قياس إحداثيات الأسطح الفارغة بالبكسل (`measure_surface.py`)
* قبل كتابة أي نص عربي بالكود فوق يافطة فارغة، تاج (label tag)، أو كتاب مرسوم بالـ AI، شغّل:
  ```powershell
  python scripts/measure_surface.py "<png_path>" --max-y-ratio 0.35
  ```
  *(للعناصر المتمركزة في منتصف الصورة مثل التاج أو الكتاب، استخدم `--max-y-ratio 1.0`)*
* استخدم النسب الناتجة (`left%`, `top%`, `width%`, `height%` / `Safe CSS`) مباشرة داخل مكون الفيديو، ثم افحص فريم `still` اختباري للتأكد البصري.

### 6) مزامنة المكتبة الموحّدة إلى `video-engine\public\`
* شغّل (معامل `<video_slug>` أصبح **اختيارياً**):
  ```powershell
  python scripts/sync_assets.py
  ```
  *(أو `python scripts/sync_assets.py <video_slug>` لإضافة أي `.png` خاص من `Assets\videos\<video_slug>\{icons,scenes,real_assets}\` فوق المكتبة الموحّدة، أو `--clean` لمسح `public\assets\` قبل المزامنة).*
* ينسخ السكربت تلقائياً:
  * جميع ملفات `.png` من المكتبة الموحّدة `Assets\shared\{hero,characters,icons,scenes,logos_docs}\*` → `public\assets\`
  * اختيارياً عند تمرير `<video_slug>`: أي `.png` إضافي من `Assets\videos\<video_slug>\{icons,scenes,real_assets}\*` → `public\assets\`
  * `sound Effect\pro_sfx\*` → `public\pro_sfx\`
* ملاحظة: لا يمس السكربت مجلد `public\audio\` لضمان بقاء ملفات الصوت المعايرة. لا تُنسخ ملفات `.jpg` الخام من `raw_flow\` أو `real_assets\` إلى `public\assets\`.

### 7) تركيب الفيديو بأدوات المحرك السينمائية المحدّثة (`Fares Cinema Primary Toolkit`)
* أنشئ ملف الفيديو داخل `src\videos\<VideoName>.tsx` وسجّله في `src\Root.tsx`.
* **استورد فقط من `../engine`** — **الأدوات الأساسية المعتمدة (Primary Toolkit):**
  * **الخلفيات والكاميرا والانتقالات:** `CornerSpotlightBackdrop`، `CameraZoom`، `AxisWhipSwap`، `DirectionalBlurFilter`، `RackFocusBackdrop`، `ZoomLanding`، `CameraImpulseBumps`، `PixelSlitPortalReveal`، `PixelMosaicWipe`، `SilhouetteMatchCut`، `VerticalCollapseWipe`، `RadialZoomThroughCut`، `CircularIrisWipe` (للقرآن والتحول الكريمي فقط)، `FadeToBlack`.
  * **القصّ والإضاءة والشخصيات والميتافور:** `CharacterPoseSwap` (مع `flipX` لتغيير النظرة)، `SelfGlowWrapper`، `FeatheredCutout`، `ThoughtBubblePop`، `HorizonStackReveal`، `DocumentHighlightCard`، `PortraitQuoteSwapCard`.
  * **التايبوجرافي:** `PerWordBlurText` (الأساسي للنبضات العربية الضخمة `76–108px`، `1–4` كلمات)، `KineticTrackText`، `QuranCard` (كريمي دافئ 100% بدون أي برواز أو خط أو مؤشر يد).
  * **الصوت:** `MasterAudioTrack`، `OrganicSfxLayer`.
  * *(Legacy / Opt-In ONLY — لا تُستخدم افتراضياً إلا عند طلب صريح: `LivingCamera3D`، `LivingCamera2D`، `OpenWorldCanvas`، `AmbientParallaxLayer`، `ConnectedBilingualBlock`).*
* **تنفيذ نبضات السرد السينمائي الصافي (إلزامي وفق `Beat Sheet` الخطوة 3):** اعتمد التأطير الحميمي (`70–88%` من الكادر، قصّ طبيعي عند منتصف الساق أو الخصر)، تبديل الوضعيات والنظرات (`CharacterPoseSwap` + `flipX`)، النبضات النصية الضخمة بجانب الرأس/الكتف/اليد (`PerWordBlurText`)، تحوّلات الإضاءة (`CornerSpotlightBackdrop`)، والـ Rack-Focus DoF (`RackFocusBackdrop`) بحيث لا يبقى أي كادر ثابتاً لأكثر من `~2 seconds`.
* **قانون العربية الجريئة أولاً (`Kinetic Arabic-First Focal Typography Law` — إلزامي):**
  * **الأصل هو العربية الضخمة المتوهّجة (`76–108px`، `1–4` كلمات ضاربة في كل نبضة)** موضوعة مباشرة بجانب رأس الشخصية أو كتفها أو يدها (`40–100px`).
  * **ممنوع** فقرات الترجمة الإنجليزية الصغيرة الإجبارية أو تثبيت النصوص في سقف الشاشة (`top: 280` أو `top: 525–600`) مع فراغ ميت بين النص والشخصية! (`ConnectedBilingualBlock` اختياري فقط عند طلب المستخدم صراحةً لترجمة إنجليزية).
  * **منع التكرار فوق اليافطات والوثائق:** عند عرض النص العربي داخل يافطة/وثيقة (`DocumentHighlightCard` / `PortraitQuoteSwapCard`)، يُسلّط عليها الزوم والتمييز مباشرة بدون تكرار النص أعلى الشاشة.
  * احسب موضع النص وحجمه مع حركة `CameraZoom` لتفادي أي قصّ على الحواف.

> ### قائمة المحظورات المطلقة (صفر تهاون)
> 1. ❌ **ممنوع** ودجات الداشبورد وPowerPoint/SaaS: أشرطة التقدّم (progress bars)، الحلقات الدائرية للنسب المئوية (circular percentage rings)، العدّادات والمؤشرات الرقمية، الخطوط الزمنية بشكل HUD، قوائم التحقق الشركاتية، وودجات SaaS السفلية.
> 2. ❌ **ممنوع** الزوم الخجول (`1.00 → 1.16` أو سقف `1.62x`) أو تصغير الشخصيات لحشرها كاملة من الرأس للقدم داخل الكادر — الشخصية + النص يجب أن تملأ **`70–88%` من الكادر** مع قصّ طبيعي عند منتصف الساق أو الخصر.
> 3. ❌ **ممنوع** فرض شبكات النقاط (`dot-grid`) أو الكرات المضيئة الصاخبة (`AmbientParallaxLayer`) أو إضافة انجراف `X/Y` مستمر أثناء الثبات (`Zero Hold Drift`).
> 4. ❌ **ممنوع** فرض ترجمة إنجليزية كاملة أو فقرات سقفية صغيرة فوق كل نبضة (`ConnectedBilingualBlock` اختياري فقط عند الطلب الصريح) — الأساس **`1–4` كلمات عربية ضخمة متوهّجة (`76–108px`)** بجانب الرأس/الكتف/اليد.
> 5. ❌ **ممنوع** الأعمدة الرأسية المرصوصة كلمة تحت كلمة، وتقطيع الإنجليزي لقطع منفصلة فوق كل كلمة عربية (عند تفعيله اختيارياً)، وتكرار النص العربي فوق يافطة/وثيقة مكتوبة بالفعل.
> 6. ❌ **ممنوع** إضافة أي موسيقى خلفية نهائياً (صوت المتحدث `-14 LUFS` + مؤثرات عضوية خفيفة `0.20–0.28` فقط).
> 7. ❌ **ممنوع** وضع أي برواز أو إطار أو خط أو مؤشر يد على `QuranCard`.
> 8. ❌ **ممنوع** وضع أي مربعات أو إطارات حول الأيقونات الحرة (`PopAsset`).
> 9. ❌ **ممنوع** تداخل نبضتين أو دخول شخصية فوق نص القراءة الأساسي (`Zero Overlap`).
> 10. ❌ **ممنوع** رسم مباني أو مشاهد بدائية بالكود أو استخدام تمايل **كاميرا** عشوائي مستمر (`floatX/Y/Rot = 0` على الكاميرا).
> 11. ❌ **ممنوع** مشاهد «الستيكر الكسول» (`Zero "Lazy Noun-Sticker" Scenes`): قالب `[Hero on right + 1 literal static icon on left + caption on top]` ثابتاً لـ `5–8s` مع Zoom فقط، أو ترك أي كادر ثابتاً بصرياً لأكثر من **`~2 seconds`** دون نبضة إخراجية/تحوّل/مقارنة/كشف ذي معنى.
> 12. ❌ **Zoom Framing Geometry Law:** NEVER start a shot with a character already at `80–85%` screen height and zoom into their face (`130%` claustrophobic crop). Start comfortably wide (`30–45%` height) and push/pan into intimate framing (`60–75%` height).
> 13. ❌ **Zero "Hero + Text Only" Shots Law:** NEVER run more than `3 seconds` showing just a lone character standing in an empty void with floating words. Every `2–3 second` beat MUST introduce a concrete, distinct visual world, real prop, spatial contrast, or story object agreed upon in the Visual Storyboard.

### 8) فحص TypeScript + فريمات QA + الرندر النهائي + المراجعة
1. تحقق من سلامة الأنواع (0 أخطاء إلزامياً):
   ```powershell
   npx tsc --noEmit
   ```
2. رندر فريم اختباري (`still`) لكل سطح مطبوع (يافطة/تاج/بطاقة قرآن/انتقال حرج):
   ```powershell
   .\scripts\render_video.ps1 -CompId <CompId> -StillFrame <frame_number>
   ```
   افتح الصورة وتأكد من التوسيط والوضوح وصفر تداخل قبل الرندر الكامل.
3. **مسار المراجعة السريعة أولاً (`30fps` + `-Draft` 486×864 JPEG ultrafast) قبل الرندر النهائي `1080×1920 @ 60fps` Master:**
   * راجع الإيقاع والعمق الـ 3D أولاً بسرعة عبر composition الـ `30fps` مع خيار `-Draft` (`486×864`, `--scale=0.45 --image-format=jpeg --jpeg-quality=65 --crf=28 --x264-preset=ultrafast`)، وبعد الاعتماد نفّذ الرندر النهائي الكامل `1080×1920 @ 60fps` (`--crf=18`, PNG frame capture) أو عدّل مشهداً واحداً عبر `-PatchBaseVideo` إلى `my style videos\`:
   ```powershell
   # أ) معاينة سريعة 486x864 (Draft: --scale=0.45 --image-format=jpeg --jpeg-quality=65 --crf=28 --x264-preset=ultrafast؛ يُفضّل مع CompId بسرعة 30fps) -> my style videos\<CompId>_DRAFT.mp4
   .\scripts\render_video.ps1 -CompId <CompId> -Draft

   # ب) رندر نطاق فريمات محدد فقط (~45–60 ثانية)
   .\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<clip>.mp4"

   # ج) تعديل مشهد واحد سريع (Single-Scene Patch) ودمجه بدقة الفريم مع الصوت على الفيديو السابق
   .\scripts\render_video.ps1 -CompId <CompId> -Frames "3120-3720" -PatchBaseVideo "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<old_final>.mp4" -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<new_final>.mp4"

   # د) رندر الفيديو النهائي الكامل 1080x1920 @ 60fps
   .\scripts\render_video.ps1 -CompId <CompId> -OutPath "C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\<name>.mp4"
   ```
   *(يمرّر السكربت تلقائياً `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` ويطبع زمن الرندر/الدمج ويشغّل `ffprobe` بعد الانتهاء. في وضع `-PatchBaseVideo` تُحفظ الرقعة المؤقتة داخل `cache\patches\` ثم تُدمج بـ `ffmpeg filter_complex` مع الصوت المحدّث ومؤثرات الـ SFX.)*
4. **قاعدة تنظيم مخرجات `my style videos\` (إلزامية):**
   * تُرندر جميع المعاينات والمسودات المؤقتة مباشرةً إلى جذر مجلد `my style videos\`.
   * فور اعتماد النسخة النهائية `1080×1920 @ 60fps` Master، **انقلها إلى مجلدها المخصص** `my style videos\<NN_video_slug>\` (مثل `01_hob_alshahawat\` و`02_tazyin_alharam_riba\`) ثم **احذف جميع المسودات والاختبارات المؤقتة** من الجذر ليبقى نظيفاً تماماً ويحتوي فقط مجلدات الفيديوهات النهائية.
5. **مراجعة نهائية إلزامية:** افحص فريمات موزعة على كامل مدة الفيديو الـ MP4 الناتج (البداية، كل انتقال/محطة، الأسطح المطبوعة، والنهاية) وتأكد من تقدّم بصري حيّ كل `1–2s` (صفر مشاهد ستيكر كسولة أو كوادر ثابتة أطول من `~2s`)، ومن المواصفات `1080×1920`, `60fps`, `h264`, `yuv420p`, `48000 Hz stereo` قبل التسليم للمستخدم.
