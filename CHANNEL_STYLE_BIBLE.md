# دستور الهوية البصرية ونظام المونتاج الثابت للقناة (`CHANNEL_STYLE_BIBLE`)

> **قاعدة إلزامية قبل أي فيديو جديد:** يجب قراءة هذا الملف بالكامل (بالإضافة إلى `AGENT_PRODUCTION_RULES.md`) والالتزام بكل بند فيه **دون استثناء أو نسيان**، ومراجعة قائمة الـ Assets والمشاهد مع المستخدم قبل كتابة أي كود أو رندر.

---

## 1. الألوان والخلفيات (بدون أي خطوط رابطة أو إطارات)
* **الخلفية الأساسية (إسبريسو غامق):**
  * `radial-gradient(circle at 50% 42%, #442B1D 0%, #2C1B12 58%, #21140D 100%)`
  * نظيفة تماماً، بدون أي خطوط بنية أو فواصل عمودية بين المشاهد.
* **خلفية النفي والتحذير الدرامي (Crimson-Espresso):**
  * `radial-gradient(circle at 50% 42%, #6E1616 0%, #3A0B0B 58%, #1B0505 100%)`
  * تتحول بسلاسة (`opacity` fade) تحت نفس الشخصية/المشهد عند لحظات النفي أو الصدمة.
* **الخلفية الفاتحة (الكريمي الدافئ — للقرآن والشرح):**
  * `radial-gradient(circle at 50% 42%, #F4EEE4 0%, #E7DFD2 62%, #DCD2C3 100%)`
  * **ممنوع البيج العادي.**
  * **ممنوع وضع أي برواز أو إطار أو خط حول بطاقة القرآن** (خلفية كريمي نظيفة كاملة الشاشة).
  * نص عربي بني إسبريسو غامق `#2A1910`، وترجمة إنجليزية برونزي دافئ `#8A5A36`، وتمييز التلاوة بوهج برونزي `#9A5B22` (بدون أي مؤشر يد على بطاقة القرآن نهائياً).
* **ألوان النصوص والتمييز على الخلفيات الغامقة:**
  * النص الأساسي: أبيض مائل للكريمي `#FAF5EE`.
  * الكلمات المحورية: ذهبي رملي دافئ `#F5D8A8` مع توهج ناعم.
  * شارة النفي والتحذير فقط (`مش`، `لا`، `ما`، `محدش`، `لأ`، `NOT`، `NEVER`، `ربا`/تحذير): خلفية حمراء قرمزية `#D23434` مع نص `#FAF5EE`.

---

## 2. الشخصيات والـ Assets (رسوم حرة بدون مربعات + أصول حقيقية للسياق)
* **الأسلوب الفني الموحّد:** رسوم كرتونية 2D نظيفة بألوان مسطحة وتظليل خفيف وخطوط حبر سوداء واضحة (`bold consistent outlines`)، **وبدون أي ملامح وجه إطلاقاً (100% Faceless — صفر عيون، صفر حواجب، صفر أنف، صفر فم)**.
* **بطل القناة الدائم (`Assets\shared\hero\`):**
  * شاب عربي بثياب بيضاء مائلة للكريمي (`#EFE7DA`) مع تطريز برونزي خفيف على الياقة والأكمام + صديري إسبريسو غامق مفتوح بأزرار برونزية + شعر بني غامق مموج + لحية مهذبة + صندل بني.
  * الوضعيات الجاهزة: `hero_neutral.png`، `hero_explaining.png`، `hero_thinking.png`، `hero_back_ots.png`.
* **الشخصية المقابلة الدائمة عند الحوار (`Assets\shared\characters\`):**
  * الشاب بالقميص الزيتوني والبنطال البيج: `friend_olive_explaining.png`، `friend_olive_shocked.png`، `friend_shrugging.png`.
* **فصل الطبقات المستقلة (Independent Layers):**
  * أي مشهد فيه أكثر من شخصية أو عنصر يُفضّل فصله لملفات PNG مستقلة (مثل `sep_man.png` و`sep_woman.png`) ليتحرك كل عنصر باستقلالية.
* **قانون تعدد الوضعيات والأصول الدقيقة بلا حدّ أقصى (`Unlimited Poses & Context-Accurate Assets Law — Anti-Laziness Asset Rule` — إلزامية):**
  * **ممنوع منعاً باتاً** وضع سقف اصطناعي لعدد وضعيات الشخصيات أو الأصول المخصّصة (مثل الاكتفاء بـ 1–2 PNG مُعادة الاستخدام لكامل الفيديو)!
  * يجب تحليل السكريبت **جملةً بجملة (`clause-by-clause`)** وطلب كل ما تحتاجه كل نبضة من وضعيات مختلفة، تعبيرات/اتجاهات نظر دقيقة، ملابس مطابقة للسياق، أو أغراض وإكسسوارات مخصّصة (`bespoke props`) — مع تقديم **برومبتات جاهزة Copy-Paste لـ Gemini Nano Banana / Google Flow** للمستخدم فور الحاجة — بحيث تهبط كل نبضة بأعلى جودة إخراجية ممكنة.
* **قاعدة إلغاء المربعات تماماً:**
  * جميع الأيقونات واللوجوهات والعناصر تكون رسوماً مفرّغة حرة بوهج خفيف أو عنوان تحتها بدون أي مربعات أو إطارات حولها.
* **قاعدة عدم الاستسهال وتجهيز الـ Assets الحقيقية والبيئية قبل الكود (إلزامية):**
  * **ممنوع الاستسهال أبداً** أو رسم مباني/مشاهد بدائية بالكود!
  * قبل كتابة أي كود، يُحلل السكريبت بالكامل وتُجهّز كل الأصول المطلوبة بالترتيب التالي:
    1. **الإنترنت (أوتوماتيك):** اللوجوهات والعلامات الحقيقية الشفافة (ChatGPT، Claude، WhatsApp، YouTube، إلخ) والوثائق والكتب والمقالات الحقيقية.
    2. **أداة `image-generator` (Nano Banana) المدمجة:** لتوليد البيئات والمباني والشخصيات والأيقونات الكرتونية الـ 2D بأسلوبنا الموحّد على خلفية `#00FFFF` وتفريغها أوتوماتيك بـ `Rule and Engine My Style\video-engine\scripts\cutout_png.py`.
    3. **Google Flow (عند تعذّر السيرفر أو عدم توفر الأصل):** إذا حصل ضغط على السيرفر (429/503) أو لم يتوفر الأصل على الإنترنت، **لا نستسهل أبداً** — بل نرجع للمستخدم فوراً ونخبره ونعطيه برومبتات جاهزة Copy-Paste لـ Google Flow ليحضر الأصل بدقة 2K ثم نفرّغه أوتوماتيك.
  * **المزيج الذهبي:** المباني والبيئات والشخصيات واليافطات الفارغة تُرسم بالـ AI (Nano Banana / Flow) بأسلوبنا الكرتوني، بينما **النص العربي المطبعي** فوق اليافطات والبطاقات يُكتب بالكود لضمان سلامة الحروف العربية 100% وإمكانية تمييز الكلمات وتحريكها مع النطق.
* **قاعدة قياس الأسطح الفارغة بدقة البكسل (Surface BBox Measurement Rule — إلزامية):**
  * قبل طباعة أي نص عربي بالكود فوق يافطة فارغة أو تاج (label tag) أو كتاب مرسوم بالـ AI، يُشغّل سكربت `Rule and Engine My Style\video-engine\scripts\measure_surface.py` لقياس الإحداثيات الدقيقة (`left%`، `top%`، `width%`، `height%`) للسطح الفارغ، مع رندر **فريم اختباري واحد (`still`)** للتأكد البصري من توسيط النص قبل رندر الفيديو الكامل.
* **قاعدة تفريغ البخار والزجاج الشفاف (إلزامية):**
  * عند تفريغ عناصر تحتوي بخاراً أو زجاجاً على خلفية `#00FFFF`، يُستخدم الخيار `--fix-steam` في `cutout_png.py` ويُتحقق بصرياً من عدم بقاء أي مسحة سماوية (`cyan tint`)، ويُحوّل لون البخار إلى كريمي دافئ ناعم (`#F4EEE4`).
* **نظام المكتبة الموحّدة للـ Assets (`Assets\shared\` — منع الخلط + إعادة الاستخدام الفوري + توفير الكوتا):**
  * **`Assets\shared\`** ← المكتبة الموحّدة الرئيسية للقناة وتضم المجلدات Clean المنظمة التالية:
    * `Assets\shared\hero\` — وضعيات بطل القناة المفرّغة (`.png`).
    * `Assets\shared\characters\` — الشخصيات المقابلة والعناصر البشرية المفصولة (`.png` مثل `friend_olive_*.png` و`sep_man.png` و`sep_woman.png`).
    * `Assets\shared\icons\` — جميع الأيقونات الكرتونية المفرّغة الشفافة (`.png`).
    * `Assets\shared\scenes\` — جميع المشاهد والبيئات والمباني المفرّغة الشفافة (`.png`).
    * `Assets\shared\logos_docs\` — اللوجوهات الحقيقية وصفحات الكتب والتفسير والوثائق (`.png`).
    * `Assets\shared\branding\` — أصول الهوية البصرية الثابتة للقناة (شعارات/فواصل/خاتمة).
  * **قاعدة الحفظ الجديدة (إلزامية):** كل أصل `.png` مفرّغ أو حقيقي جديد يُجهَّز لأي فيديو قادم يُحفظ **مباشرةً** داخل المجلد المناسب في `Assets\shared\{hero,characters,icons,scenes,logos_docs,branding}\` ليكون متاحاً فوراً لكل الفيديوهات المستقبلية بدون تكرار أو إعادة توليد.
  * **`Assets\videos\<video_slug>\raw_flow\`** ← يُستخدم **فقط** كأرشيف للملفات الخام (`.jpg` / مخرجات التوليد الأصلية قبل التفريغ)، ولا تُنسخ الملفات الخام إلى `shared\` أو `public\assets\`.
  * **المزامنة:** تشغيل `python scripts/sync_assets.py` (بدون أي وسائط) ينسخ كل ملفات `.png` من المكتبة الموحّدة (`hero`, `characters`, `icons`, `scenes`, `logos_docs`) إلى `video-engine\public\assets\` بالإضافة إلى `sound Effect\pro_sfx\` إلى `public\pro_sfx\` (مع الحفاظ على `public\audio\`). وتمرير `<video_slug>` اختياري لإضافة أي ملفات `.png` إضافية من `Assets\videos\<video_slug>\{icons,scenes,real_assets}\`.

---

## 3. النصوص الحركية الجريئة — العربية أولاً (`Kinetic Arabic-First Focal Typography Law` — صفر تداخل)
* **جملة/نبضة واحدة فقط في كل لحظة** متزامنة مع النطق (ممنوع تكديس عبارتين فوق بعض؛ النبضة القديمة تختفي بالكامل قبل بدء النبضة الجديدة بـ `0.05s` على الأقل).
* **قانون العربية الجريئة الضخمة أولاً (`Kinetic Arabic-First Focal Typography Law` — إلزامي):**
  * السرد البصري الأساسي يعتمد على **كلمات عربية ضخمة، جريئة، ومتوهّجة (`76–108px`، من `1–4` كلمات ضاربة في كل نبضة)** عبر **`PerWordBlurText`** أو **`KineticTrackText`**.
  * **ممنوع تماماً** إجبار فقرة ترجمة إنجليزية كاملة فوق كل نبضة أو حشر جمل صغيرة في سقف الشاشة!
  * **ممنوع** الفجوات الميتة (`400–500px`) بين النص والعنصر المتحدث عنه — يُوضع النص **بجانب رأس الشخصية أو كتفها أو يدها مباشرة (`40–100px`)** ليكون جزءاً لا يتجزأ من التكوين البصري.
* **الخطوط:**
  * النص العربي المحوري: `IBM Plex Sans Arabic` Bold (`rtl`) بحجم **`76–108px`**.
  * الآيات القرآنية والأحاديث وبطاقات التفسير: `Amiri` Bold/Regular (بطاقة `QuranCard` كريمي دافئ نظيفة 100% بدون أي برواز أو خط أو مؤشر يد).
  * الإنجليزية (اختيارية فقط عند الطلب الصريح): `Inter` Bold (`ltr`).
* **الترجمة الثنائية الإنجليزية (`ConnectedBilingualBlock` — Opt-In / Legacy فقط):**
  * **ليست إلزامية إطلاقاً.** تُستخدم **فقط** كخيار اختياري (`opt-in`) عندما يطلب المستخدم صراحةً ترجمة إنجليزية مصاحبة للفيديو. وعند استخدامها، تكون الإنجليزية جملة `LTR` متصلة طبيعية بدون تقطيعها لفتافيت، وبدون عمود رأسي مرصوص كلمة تحت كلمة.
* **منع التكرار فوق اليافطات والوثائق والأختام:**
  * عندما يُكتب النص العربي داخل يافطة/تاج أو وثيقة (`DocumentHighlightCard` / `PortraitQuoteSwapCard`)، يُركّز الزوم والتمييز عليها مباشرة بدون تكرار نفس النص فوقها في أعلى الشاشة.
* **التنويع المكاني والإخراجي للنص (بدل الثبات في مكان واحد):**
  1. **بجانب رأس/كتف/يد الشخصية (Primary Hero Side Punch):** **`1–4` كلمات عربية ضخمة متوهّجة (`76–108px`)** عبر `PerWordBlurText` ملاصقة مباشرة لمساحة الكادر المفتوحة حول الشخصية.
  2. **خلف الشخصية بالعمق (Behind Character Depth Layer):** نص ضخم بارز خلف كتف/ظهر الشخصية لإحساس سينمائي عميق.
  3. **تقسيم النبضة مكانياً (Split-Clause Placement):** كلمة/عبارة في جهة والرد أو التباين في الجهة المقابلة (خصوصاً وقت المقارنات أو الحوار).
  4. **منتصف الشاشة فوق Rack-Focus DoF Blur:** لإبراز القواعد الذهبية أو لحظات الصدمة عبر `RackFocusBackdrop` + `PerWordBlurText`.
  5. **موضع آمن مع الزوم العنيف:** يُحفظ النص داخل حاوية متوافقة مع محور `CameraZoom` لمنع أي قصّ على حواف الشاشة.
* **قاعدة Zero Overlap الصارمة:** ممنوع دخول أي شخصية أو عنصر فوق نص القراءة الأساسي في أي فريم (إلا في حالة النص الخلفي المقصود كـ Depth Layer خلف الكتفين مع الحفاظ على وضوح الكلمات).

---

## 4. فيزياء الكاميرا والتأطير الجريء والانتقالات (`Bold Fares Cinema Framing & Camera Law`)
> **القانون الذهبي للسرعة والجرأة:** تأطير سينمائي قريب وحميمي، انتقالات whip خاطفة ومُشبعة بـ Directional Motion Blur حقيقي، و**صفر تمايل عشوائي مستمر للكاميرا (`floatX/Y/Rot = 0` على الكاميرا)**. *(أما الشخصيات والعناصر الأساسية فتُعطى حركة عضوية حيّة ناعمة ومدروسة — تنفّس خفيف، تأكيد مقياس/ميل تفاعلي مع النبرات، وتبديل وضعيات ونظرات — وفق البند **7**).*

* **قانون التأطير الجريء والهيمنة البصرية (`Bold Fares Cinema Framing` — إلزامي):**
  * **الشخصية + النصوص الحركية معاً لا بد أن تحتل `70–88%` من مساحة الكادر.**
  * **الشخصيات تُؤطَّر قريباً وحميمياً عمداً** (مقصوصة بشكل طبيعي عند منتصف الساق أو الخصر `mid-calf / waist`) — **ممنوع** تصغير الشخصية فقط لحشرها كاملة من الرأس إلى القدم داخل الكادر!
  * يُدمج أسفل القصّات بسلاسة عند الحاجة عبر **`FeatheredCutout`** (`bottomFeatherPct = 22`) وهالة ضوئية متطابقة اللون **`SelfGlowWrapper`** (`SELF_GLOW_BLUR_PX = 50`).
* **قانون هندسة الزوم والتأطير (`Zoom Framing Geometry Law` — إلزامي):**
  * **NEVER** start a shot with a character already at `80–85%` screen height and zoom into their face (`130%` claustrophobic crop). Start comfortably wide (`30–45%` height) and push/pan into intimate framing (`60–75%` height).
* **الكاميرا والزوم الجريء الافتراضي (`CameraZoom` + `CameraImpulseBumps` + `AxisWhipSwap`):**
  * **زوم سينمائي جريء `1.5×–4.35×`** عبر **`CameraZoom`** (تشمل `SLAM_MEDIUM = 1.65`، `SLAM_DRAMATIC = 2.88`، وحتى **`ZOOM_EPIC_DOLLY = 4.35`** للـ Z-dolly التراكمي).
  * **ممنوع** الزوم الخجول أو البطيء الميت (`1.00 → 1.16` أو حصر الزوم تحت `1.62x`).
  * **حركة كاميرا مقصودة كل `2–3` ثواني:** `CameraZoom` جريء، هبوط ثقيل بدون ارتداد (`ZoomLanding` بـ `heavyEaseOut`)، ونبضات صدمة متزامنة مع الإيقاع **`CameraImpulseBumps`** (`8f @ 30fps` X-snap + blur).
  * **سرعات Whip وMotion Blur اتجاهي حقيقي:**
    * **`WHIP_SNAP_SEC = 0.36s`** (سويتشات خاطفة حاسمة).
    * **`WHIP_CINEMATIC_SEC = 0.77s`** (`23f @ 30fps` — انتقالات سينمائية عريضة).
    * **`DirectionalBlurFilter`** اتجاهي (`stdDeviation="x y"`) يصل حتى **`42px`** داخل **`AxisWhipSwap`** (وليس تغبيشاً عاماً ضعيفاً).
* **خلفية نظيفة غير مزحومة (`CornerSpotlightBackdrop` — صفر ضوضاء بصرية):**
  * الخلفية الافتراضية المعتمدة هي **`CornerSpotlightBackdrop`** النظيفة (`espresso` / `cream` / `crimson` / `charcoal` / `crimsonStudio` / `blue` / `white`) مع حركة إضاءة overscan-safe ناعمة.
  * **ممنوع** فرض شبكات النقاط (`dot-grid`) أو الكرات المضيئة العائمة الصاخبة افتراضياً! (`AmbientParallaxLayer` و`LivingCamera3D` / `LivingCamera2D` / `OpenWorldCanvas` مُخفّضة إلى **Legacy / Opt-In فقط** عند الطلب الصريح).
* **قاعدة الزوم المستمر الحيّ بدون انجراف (`Continuous Alive Zoom Creep — Zoom Only, Zero Drift`):**
  * في لحظات الثبات القصيرة بين الحركات، تواصل الكاميرا تقريبًا ناعمًا مستمرًا (`scale` فقط)، **وممنوع إضافة انجراف X/Y مستمر أثناء الثبات (`Zero Hold Drift`)**.
* **المنحنيات المعتمدة:**
  * الهبوط الثقيل بدون ارتداد: `heavyEaseOut = Easing.bezier(0.16, 1.0, 0.30, 1.0)`
  * انتقالات الـ Whip الحادة: `whipExp = Easing.bezier(0.76, 0.0, 0.24, 1.0)`
  * الانتقالات السلسة: `midSmooth = Easing.bezier(0.38, 0.0, 0.28, 1.0)`
  * التنفّس الخفيف: `gentleSin = Easing.inOut(Easing.sin)`
  * تلاشي وظهور العناصر: `softOut = Easing.bezier(0.22, 0.08, 0.22, 1.0)`
  * Spring للعناصر: `{ damping: 18, stiffness: 175, mass: 0.78 }`.
* **أرقام المدد والفيزياء المعتمدة:**
  * **`WHIP_SNAP_SEC = 0.36s`** | **`WHIP_CINEMATIC_SEC = 0.77s`** (`23f @ 30fps`) | **`AxisWhipSwap` blur max = `42px`**.
  * **`ZOOM_EPIC_DOLLY = 4.35`** | **`SLAM_DRAMATIC = 2.88`** | **`SLAM_MEDIUM = 1.65`**.
  * **`IMPULSE_BUMP_FRAMES_30 = 8`** (`~0.267s`) | **`RACK_FOCUS_BLUR_PX = 16`** (`>11×` DoF drop).
  * **دخول البطل بظهره (`OverTheShoulderHero`):** **`OTS_SEC = 0.55s`**.
  * **الانتقال الدائري (`CircularIrisWipe`):** **`IRIS_SEC = 0.58s`** — يُستخدم **فقط** لبطاقات الآيات والأحاديث وللتبديل بين الخلفية الإسبريسو الغامقة والكريمي الدافئة والعكس.
  * **الوميض الضوئي السريع (`LightFlashReveal`):** **`FLASH_SEC = 0.38s`**.
  * **التلاشي للأسود (`FadeToBlack`):** **`FADE_TO_BLACK_SEC = 0.733s`** (`22f @ 30fps`) أو **`FADE_TO_BLACK_FAST_SEC = 0.667s`** (`20f @ 30fps`).
  * **المقاس الطيفي:** `SILHOUETTE_STROBE_SEC = 0.15s`.
* **الانتقالات والتقنيات السينمائية المعتمدة (Fares Cinema Toolkit):**
  1. **`CameraZoom` + `CameraImpulseBumps` + `ZoomLanding`:** تأطير قريب جريء (`1.5×–4.35×`) ونبضات إيقاعية حية.
  2. **`AxisWhipSwap` + `DirectionalBlurFilter` (`42px`):** انتقالات X/Y حادة مشبعة بالضبابية الاتجاهية الحقيقية (مع خيار `flashCardColor`).
  3. **`RadialZoomThroughCut`:** قطع انفجاري بالـ Radial Zoom-Blur نحو المشهد التالي.
  4. **`PixelSlitPortalReveal` و`PixelMosaicWipe`:** فتح بوابات ضوئية وموزاييك بكسلات درامي.
  5. **`SilhouetteMatchCut` و`VerticalCollapseWipe`:** قطع مطابقة بالسيليويت ومحو رأسي/منتصف نظيف.
  6. **`RackFocusBackdrop` (`16px` DoF Bokeh):** عزل درامي للخلفية لإبراز النص العربي الضخم أو سحابة التفكير أو البطاقة الوثائقية.
  7. **`CircularIrisWipe` و`OverTheShoulderHero` و`FadeToBlack`:** التحول الكريمي للقرآن، لقطة ما وراء الكتف، والخاتمة السينمائية.
* **البطاقات الوثائقية والمجاز البصري المعتمد:** `ThoughtBubblePop`، `DocumentHighlightCard`، `PortraitQuoteSwapCard`، `HorizonStackReveal`، `FeatheredCutout`، `SelfGlowWrapper`.

---

## 5. الصوت والإخراج التقني والمسارات الدائمة
* **المقاس والجودة:** فيديو طولي `9:16` بدقة `1080×1920`، معدل إطارات **`60fps`**، كودك `H.264` MP4 (`yuv420p`).
* **الصوت:**
  * **قاعدة قص السكتات الذكي بالـ `FFmpeg` (`Smart Silence Trimming`):** يُشغّل أوتوماتيكياً داخل `scripts/prepare_audio.py` قبل معادلة `-14.0 LUFS` واستخراج توقيتات Whisper: إزالة الصمت في البداية والنهاية بالكامل، وقص السكتات الداخلية الأطول من `0.35s` (تحت `-35 dB`) مع إبقاء `0.15s` كنَفس طبيعي للحفاظ على الوقفات الدرامية بدون تقطيع آلي (`stop_silence=0.15` في FFmpeg 8، مع خيار `--no-trim-silence` للتعطيل عند الحاجة فقط).
  * معادلة صوت المتحدث ليكون عالياً وواضحاً جداً **`-14.0 LUFS`** (`48000 Hz` Stereo).
  * **ممنوع إضافة أي موسيقى خلفية نهائياً.**
  * مؤثرات صوتية عضوية ناعمة فقط من `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\sound Effect\pro_sfx\` (`pro_whoosh_deep.wav`، `pro_air_swipe.wav`، `pro_wood_pop.wav`، `pro_cinema_boom.wav`، `pro_iris_organic.wav`، `pro_warm_chime.wav`) بمستوى خفيف متزن (`0.20–0.28`).
* **استخراج التوقيتات:** عبر `faster-whisper` محلياً من خلال `prepare_audio.py` (تمرير مصفوفة `numpy` 16kHz float32 مباشرة لتفادي خطأ PyAV على Python 3.14).
* **المسارات الدائمة للمحرك والأدوات:**
  * **مجلد القواعد والمحرك الدائم:** `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\Rule and Engine My Style\`
  * **محرك Remotion 4.0.242 الدائم:** `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\Rule and Engine My Style\video-engine\`
  * **دليل عمل الوكيل الإلزامي:** `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\Rule and Engine My Style\AGENT_PRODUCTION_RULES.md`
  * **وحدات المحرك المغلقة:** `Rule and Engine My Style\video-engine\src\engine\` (`tokens.ts`، `Typography.tsx`، `CameraAndTransitions.tsx`، `ForensicPrimitives.tsx`، `AudioLayer.tsx`، `index.ts`) — الأدوات الأساسية: `CornerSpotlightBackdrop`، `CameraZoom`، `AxisWhipSwap`، `DirectionalBlurFilter`، `RackFocusBackdrop`، `ZoomLanding`، `CameraImpulseBumps`، `CharacterPoseSwap`، `PerWordBlurText`، `QuranCard`، إلخ (مع بقاء `LivingCamera3D`/`ConnectedBilingualBlock`/`AmbientParallaxLayer` كـ legacy/opt-in فقط للتوافق العكسي).
  * **ملفات الفيديوهات:** `Rule and Engine My Style\video-engine\src\videos\`
  * **سكربتات الأتمتة:** `Rule and Engine My Style\video-engine\scripts\` (`prepare_audio.py`، `cutout_png.py`، `measure_surface.py`، `sync_assets.py`، `extract_camera_track.py`، `render_video.ps1`)
  * **مخرجات الفيديوهات النهائية:** `C:\Users\hazoz\OneDrive\Desktop\Social Media\Fares Engine\my style videos\`
* **الرندر على Windows:** تشغيل Remotion دائماً عبر `scripts\render_video.ps1` الذي يمرّر `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` لتفادي خطأ `MAX_PATH`.
* **المراجعة الإلزامية قبل التسليم:** فحص فريمات QA (`still`) للأسطح والنصوص الحرجة (خاصة لقطات OTS المزاحة يميناً) أولاً، ثم مسار مراجعة سريع عبر **`30fps` + `-Draft` (`540×960`, `--scale=0.5 --crf=26`)** لاعتماد الإيقاع والعمق الـ 3D قبل الرندر النهائي **`1080×1920 @ 60fps` Master**، ومراجعة فريمات موزعة على كامل مدة الـ MP4 النهائي للتأكد من صفر قصّ أو تداخل قبل التسليم.

---

## 6. الهوية الرسمية المعتمدة للقناة (`Official Channel Branding`)
* **الاسم الرسمي المعتمد للقناة:** **«الدعوة إلى الله / CALLING TO ALLAH»** (أسلوب Typography فاخر: `Amiri Bold` + `Inter` بالألوان الرسمية إسبريسو غامق + ذهبي رملي `#F5D8A8` + كريمي `#FAF5EE`).
* **ملفات الهوية الرسمية النهائية في `Assets\shared\branding\`:**
  * `channel_logo_square_1x1.png` (`2048×2048` — صورة الحساب المربعة).
  * `channel_logo_circle.png` (`2048×2048` — الشعار الدائري).
  * `channel_banner_16x9.png` (`2560×1440` — بانر القناة).
* **مؤجل لاحقاً:** تصميم فيديو خاتمة متحركة (`Outro`) ثابتة تُرفق تلقائياً بنهاية جميع الفيديوهات عند الحاجة.

---

## 7. قانون السرد السينمائي الصافي لحظة بلحظة (`Pure Fares Cinema Storytelling Law` — Anti-Lazy-Sticker & Anti-Dashboard Rule)

> **قاعدة جوهرية دائمة على مستوى القناة:** يُلزم تطبيق هذا القانون في كل مشهد من كل فيديو دون استثناء — الهدف هو **مشهد سينمائي صافي ومُخرج عاطفياً يعيش مع كل كلمة**، لا مجرد ملصقات ثابتة ولا لوحات تحكم (Dashboards).

* **منع مشاهد «الستيكر الكسول» (`Zero "Lazy Noun-Sticker" Scenes — Anti-Template Law`):**
  * **ممنوع نهائياً** الركون إلى القالب المكرر الكسول: `[البطل على اليمين + أيقونة واحدة حرفية ثابتة على اليسار + نص فوقهم]` يبقى ثابتاً بلا تغيير لمدة `5–8` ثوانٍ بينما الكاميرا وحدها تعمل Zoom!
* **قانون منع لقطات «البطل + نص فقط» (`Zero "Hero + Text Only" Shots Law` — إلزامي):**
  * **NEVER** run more than `3 seconds` showing just a lone character standing in an empty void with floating words. Every `2–3 second` beat MUST introduce a concrete, distinct visual world, real prop, spatial contrast, or story object agreed upon in the Visual Storyboard.
* **جدول إخراج الثانية بالثانية الإلزامي (`Mandatory Second-by-Second Director Beat Sheet — 1–2s Micro-Beats`):**
  * قبل توليد أي Assets أو كتابة أي سطر كود Remotion، يجب تقسيم **كل مشهد** إلى نبضات إخراجية دقيقة (**`1–2 second` micro-beats**).
  * كل نبضة (`Beat`) لا بد أن تقدّم **فعلاً بصرياً متعمداً**: حركة، أو تحوّلاً، أو مقارنة، أو سبباً ونتيجة، أو كشفاً (`reveal`) متزامناً بالضبط مع الكلمات المنطوقة.
  * **ممنوع** بقاء أي كادر أو تكوين ثابتاً بصرياً لأكثر من **`~2 seconds`** دون تقدّم بصري ذي معنى.
* **السرد السينمائي الصافي بدلاً من ودجات الداشبورد (`Pure Fares Cinema Storytelling Law`):**
  * عبّر عن **العاطفة والتباين الدرامي** عبر أدوات السينما النظيفة:
    * **التأطير الحميمي للشخصيات (`70–88%` من الكادر، قصّ طبيعي عند منتصف الساق أو الخصر).**
    * **تبديل الوضعيات واتجاهات النظر (`CharacterPoseSwap` + `flipX`).**
    * **التايبوجرافي العربي الضخم الحركي (`PerWordBlurText` / `KineticTrackText` بحجم `76–108px`).**
    * **تحوّلات الإضاءة الدرامية والسبوتلايت (`CornerSpotlightBackdrop`).**
    * **عزل العمق البصري (`RackFocusBackdrop` بـ `16px` bokeh).**
    * **الميتافور البصري النظيف** (`ThoughtBubblePop`، `DocumentHighlightCard`، `PortraitQuoteSwapCard`، `HorizonStackReveal`، `FeatheredCutout`، `SelfGlowWrapper`).
  * **ممنوع نهائياً (BANNED):** أشرطة التقدّم (Dashboard progress bars)، الحلقات الدائرية للنسب المئوية (circular percentage rings)، العدّادات والمؤشرات الرقمية، الخطوط الزمنية بشكل HUD، قوائم التحقق الشركاتية، وودجات SaaS السفلية!
* **حركة حيّة ناعمة ومدروسة على الشخصيات والعناصر (`Subtle Alive Motion on Characters & Props`):**
  * امنح الشخصيات والعناصر المفتاحية حركة عضوية منضبطة غير مزعجة (وليست تمايلاً عشوائياً):
    * تنفّس / حضور خفيف مستمر (`gentle breathing`).
    * ميلان أو تأكيد مقياس تفاعلي خفيف عند النبرات والكلمات المحورية (`subtle reactive tilt/scale emphasis on spoken accents`).
    * تبديل حاد وواضح في النظرة أو الوضعية (`CharacterPoseSwap` + `flipX`) عند كل تحوّل درامي.
  * الهدف أن تبدو المشاهد **مُخرجة سينمائياً وحيّة** لا كملصقات صلبة ولا كواجهات PowerPoint/SaaS.
