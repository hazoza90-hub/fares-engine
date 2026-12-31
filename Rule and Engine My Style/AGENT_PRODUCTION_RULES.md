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
  * الفيزياء والكاميرا الحيّة (الافتراضية الرسمية **`LivingCamera3D`** 2.5D/3D): `PAN_SEC = 0.50`، `OTS_SEC = 0.55`، `IRIS_SEC = 0.58`، `FLASH_SEC = 0.38`، `WORD_FADE_SEC = 0.16`، `MAX_CAM_BLUR = 7`، `perspective: 950px`، Optical Z-Dolly، Banking (`rotateY ±9.5°` / `rotateX ±5.5°`)، Z-Arc swoops (حتى `-230px`)، Orbit (`±2.6°` yaw / `±1.1°` pitch)، وطبقات العمق (`--cam-text-z: 42px`, `--cam-pop-z: 60px`, `--cam-card-z: 75px`, `--cam-behind-z: -195px`, الشخصيات `0px`)، وحركة كاميرا مقصودة كل `2–3` ثواني (Accent Push-In `1.22x–1.62x` خلال `0.40–0.55s` + Reframing + Pull-Back).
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

### 3) تحليل السكريبت Beat-by-Beat وخريطة العالم المفتوح الـ 2D وتدقيق الـ Assets
* اقرأ/اسمع السكريبت كاملاً وقسّمه لمحطات (`Stations`) موزعة في **عالم مفتوح 2D حقيقي (`X + Y`)**:
  * **ممنوع** رصّ كل المحطات على خط أفقي مسطح واحد (`y = 0`) بمسافات `2400px` فاضية!
  * ضع المحطات بمسافات قريبة (`~1150–1550px`) قطرياً ورأسياً وأفقياً بحيث يدخل المشهد الجديد الكادر لحظة خروج القديم (**صفر فراغ أسود**).
* **قانون الإخراج البصري لحظة بلحظة والميتافور الحركي (`Beat-by-Beat Visual Directing & Motion-Graphics Metaphors Law — Anti-Lazy-Sticker Rule` — إلزامي قبل الأصول والكود):**
  * **Zero "Lazy Noun-Sticker" Scenes (Anti-Template Law):** ممنوع تماماً الاعتماد على القالب الكسول `[Hero on right + 1 literal static icon on left + caption on top]` ثابتاً لمدة `5–8s` بينما الكاميرا فقط تعمل Zoom.
  * **Mandatory Second-by-Second Director Beat Sheet (`1–2s` Micro-Beats):** قبل توليد أي Assets أو كتابة كود Remotion، قسّم كل مشهد إلى نبضات **`1–2 second`** بحيث تضيف **كل نبضة** فعلاً بصرياً متعمداً (action / transformation / comparison / cause-and-effect / reveal) متزامناً مع الكلمات المنطوقة بالضبط. لا يُسمح ببقاء أي كادر ثابت بصرياً لأكثر من **`~2 seconds`** دون تقدّم بصري ذي معنى.
  * **Visual Metaphors & Kinetic Motion Graphics Over Literal Clipart:** عبّر عن *الفكرة والتباين العاطفي* لا عن الأسماء الحرفية فقط — ادمج رسوم القصة المخصّصة مع موشن جرافيكس تحريري مبرمج بـ Remotion (قوائم تحقق حيّة بعلامات **`✓`/`✗`** متحركة، كشف `comfort-bubble vs. true-scale pull-back`، عدّادات ومؤشرات قياس متحركة `meters/gauges`، خطوط زمنية `1 → 2 → 3`، تحوّلات تباين المقياس `scale-contrast morphs`، انزياح الستائر/انفتاح الأبواب `parting veils / opening doors`).
  * **Subtle Alive Motion on Characters & Props:** امنح الشخصيات والعناصر الأساسية حركة عضوية ناعمة ومدروسة (تنفّس/طفو خفيف `gentle breathing/floating`، ميل/تأكيد مقياس تفاعلي مع النبرات المنطوقة `subtle reactive tilt/scale emphasis on spoken accents`، وذرّات ضوء عائمة `ambient floating light motes`) حتى تبدو المشاهد مُخرجة وحيّة لا ملصقات صلبة.
* **إيقاع بصري وكاميرا حيّة إلزامي:** حدث بصري جديد + حركة كاميرا مقصودة كل **`2–3s`** (`Accent Push-In` من `1.22x–1.62x` خلال `0.40–0.55s`، أو `Reframing` بين العناصر، أو `Pull-Back` لـ OTS/مقارنة) — **ممنوع** الزوم البطيء الميت (`1.00 → 1.16` على 10 ثواني)!
* **قاعدة الزوم المستمر الحيّ بدون انجراف (`Continuous Alive Zoom Creep — Zoom Only, Zero Drift`):** في لحظات الثبات/اللقطات الواسعة بين الحركات، تواصل الكاميرا تقريبًا ناعمًا مستمرًا (`~3.5%/ثانية`) فقط فوق الـ `Accent Push-Ins`، **وممنوع إضافة انجراف X/Y مستمر أثناء الثبات (`Zero Hold Drift`)**.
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

### 7) تركيب الفيديو باستخدام وحدات المحرك المغلقة وقوانين العالم الحيّ والنص المدمج
* أنشئ ملف الفيديو داخل `src\videos\<VideoName>.tsx` وسجّله في `src\Root.tsx`.
* **استورد فقط من `../engine`** (`tokens.ts`, `Typography.tsx`, `CameraAndTransitions.tsx`, `AudioLayer.tsx`):
  * **`LivingCamera3D` (الافتراضية الرسمية 2.5D/3D!) + `AmbientParallaxLayer`** مع `CameraPose` و`ParallaxOrb`:
    * `perspective: 950px`، Optical Z-Dolly من `pose.scale`، Banking (`rotateY ±9.5°`, `rotateX ±5.5°`)، Z-Arc swoops (حتى `-230px`)، Orbit (`±2.6°` yaw / `±1.1°` pitch)، ومتغيرات العمق (`--cam-text-z: 42px` لمنع قصّ اليمين في OTS، `--cam-pop-z: 60px`، `--cam-card-z: 75px`، `--cam-behind-z: -195px`، الشخصيات `0px`).
    * *(تُبقى `LivingCamera2D` و`OpenWorldCanvas` فقط للتوافق العكسي مع المشاريع القديمة.)*
  * `CrimsonMoodLayer`، `CircularIrisWipe`، `LightFlashReveal`، `OverTheShoulderHero` (في `screen-space` خارج `LivingCamera3D` لعمق Parallax حقيقي)، `ProhibitionStamp`، `PopAsset`
  * `ConnectedBilingualBlock`، `SideEditorialCallout`، `BehindHeroText`، `QuranCard`، `HorizontalInfoCards`
  * `MasterAudioTrack`، `OrganicSfxLayer`
* **تنفيذ نبضات الميتافور والحركة الحيّة (إلزامي وفق `Beat Sheet` الخطوة 3):** ابرمج عناصر الموشن جرافيكس التحريرية (`✓`/`✗`، `comfort-bubble`، `meters/gauges`، `1 → 2 → 3`، `morphs`، `parting veils/doors`) وطبقات الحركة الحيّة الناعمة على الشخصيات والعناصر (`gentle breathing/floating`، `reactive tilt/scale` على النبرات، `ambient floating light motes`) بحيث لا يبقى أي كادر ثابتاً لأكثر من `~2 seconds`.
* **قانون النص كجزء من المشهد (`Scene-Integrated Typography` — إلزامي):**
  * قرّب النصوص مباشرة (**`40–100px`**) فوق/بجانب/تحت العنصر المتحدث عنه (مثلاً `top: 525–600` فوق الرأس/الأيقونة بدلاً من `top: 280`).
  * **منع التكرار فوق اليافطات والأختام:** عند كتابة العربي داخل يافطة/تاج يتبني كلمة بكلمة مع زوم الكاميرا، يُكتفى بسطر إنجليزي رشيق فوق حافة اليافطة مباشرة بدون تكرار العربي أعلى الشاشة.
  * ادمج كلمات المعادلات فوق/تحت الأيقونات مباشرة (`مال` فوق الفلوس + `مقابل الزمن` فوق الساعة الرملية + `= ربا!` تحتهم)، والمقارنات فوق وتحت كل أيقونة مع Reframing، والحوار فوق كل متكلم في جهته.
  * احسب عرض النصوص وموضعها عند كل Push-In (`left + width` حول هدف الكاميرا) لتفادي أي قصّ على الحواف.

> ### قائمة المحظورات المطلقة (صفر تهاون)
> 1. ❌ **ممنوع** الأعمدة الرأسية المرصوصة كلمة تحت كلمة.
> 2. ❌ **ممنوع** تقطيع الإنجليزي لقطع منفصلة فوق كل كلمة عربية (الإنجليزي جملة متصلة طبيعية `LTR`).
> 3. ❌ **ممنوع** رصّ كل المحطات على خط أفقي مسطح واحد (`y = 0`) بمسافات `2400px` فاضية أو إضافة أي خطوط/فواصل عمودية بين المشاهد.
> 4. ❌ **ممنوع** الزوم البطيء الميت (`1.00 → 1.16` على 10 ثواني) — يجب تحريك الكاميرا بقصد كل `2–3` ثواني، وإضافة **انجراف X/Y مستمر أثناء الثبات** (فقط `Continuous Alive Zoom Creep` `~3.5%/s` في الـ `scale` بدون أي انجراف `X/Y`!).
> 5. ❌ **ممنوع** تثبيت النصوص في سقف الشاشة (`top: 280`) بمسافة `400–500px` بعيداً عن العناصر أو تكرار العربي فوق يافطة مكتوبة بالفعل.
> 6. ❌ **ممنوع** إضافة أي موسيقى خلفية نهائياً (صوت المتحدث `-14 LUFS` + مؤثرات عضوية خفيفة `0.20–0.28` فقط).
> 7. ❌ **ممنوع** وضع أي برواز أو إطار أو خط أو مؤشر يد على `QuranCard`.
> 8. ❌ **ممنوع** وضع أي مربعات أو إطارات حول الأيقونات الحرة (`PopAsset`).
> 9. ❌ **ممنوع** تداخل جملتين أو دخول شخصية فوق نص القراءة الأساسي (`Zero Overlap`).
> 10. ❌ **ممنوع** رسم مباني أو مشاهد بدائية بالكود أو استخدام تمايل **كاميرا** عشوائي مستمر (`floatX/Y/Rot = 0` على الكاميرا؛ المسموح والمطلوب هو حركة حيّة عضوية ناعمة ومدروسة على الشخصيات والعناصر: تنفّس/طفو خفيف، ميل/مقياس تفاعلي مع النبرات، وذرّات ضوء عائمة).
> 11. ❌ **ممنوع** مشاهد «الستيكر الكسول» (`Zero "Lazy Noun-Sticker" Scenes`): قالب `[Hero on right + 1 literal static icon on left + caption on top]` ثابتاً لـ `5–8s` مع Zoom فقط، أو ترك أي كادر ثابتاً بصرياً لأكثر من **`~2 seconds`** دون نبضة إخراجية/تحوّل/مقارنة/كشف ذي معنى.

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
