# مراحل التنفيذ على Google AI Studio (Build) — موقع مفاجأة 2027 لوفاء

الملف ده فيه خطوات التشغيل (بالعربي) وبرومبتات المراحل (بالإنجليزي، تتلصق زي ما هي في AI Studio). البريف الكامل في ملف **wafaa-2027-v3-brief.md**.

## الخطوات

1. افتح AI Studio، ادخل **Build**، واختار **Web app** (الافتراضي React).
2. أول رسالة: ارفع ملف البريف `wafaa-2027-v3-brief.md` (لو ما اتقبلش كمرفق، غيّر امتداده لـ `.txt` أو الصق محتواه)، وارفع الصور التسعة بالترتيب: 1 صورة الجواب والخلفية، 2 الصورة الكبيرة، 3 إلى 9 التايم لاين. بعدها الصق **Prompt 1**.
3. استنى لحد ما البريفيو يشتغل من غير أخطاء، وبعدين ابعت **Prompt 2**، وهكذا بالترتيب. لو ظهر خطأ في البناء اكتب: `Fix any build issues with the current code.`
4. **الصور والخطوط:** مش مضمون إن AI Studio يحفظ الصور المرفقة كملفات في المشروع. الطريقة المضمونة بعد المرحلة الأولى: من Settings افتح تاب **GitHub** واعمل ريبو من التطبيق، وبعدين من موقع GitHub افتح فولدر `public` واعمل Add file ثم Upload files، وحط الصور في `public/photos/` بأسماء `photo-01.jpg` لـ `photo-09.jpg`، والخطوط في `public/fonts/` بأسماء `Norsal` و`AmiraTypo` و`GraphicSchool` و`Galaxy` (الصيغة woff2 أو ttf أو otf). ارجع AI Studio واعمل Pull للتغييرات.
5. **الأغنية:** اللينك في `src/config.ts` عند `SONG_URL`. غيّره من هناك لو احتجت. كمان فيه `TOGETHER_SINCE` (تاريخ بداية قصتكم) و`WHATSAPP_NUMBER` (رقمك بصيغة دولية من غير +)، والاتنين اختياريين.
6. **التجربة:** افتح الموقع ومعاه `?now=2026-12-31T23:59:50+02:00` في آخر اللينك وهتشوف لحظة منتصف الليل بعد ثواني.
7. **النشر:** من AI Studio اختار Deploy to Cloud Run (ممكن يتطلب فوترة حسب استخدامك)، أو ارفع الريبو على Netlify أو Vercel أو Firebase Hosting بأمر البناء `npm run build` ومجلد الإخراج `dist`. جرّب الأغنية على اللينك المنشور، مش على البريفيو.

---

## Prompt 1 — foundation, gate, intro, song

```
Read the attached brief (wafaa-2027-v3-brief.md) completely before writing any code. It is the only source of truth for copy, colours, fonts and behaviour. Platform: web app, React. No Gemini or AI features, no API keys, no Firebase, no login, no database.

Build PHASE 1 only:
1. The project scaffold exactly as in "Project layout" (§0). Create public/photos and public/fonts with a .gitkeep in each so the folders exist. Create src/config.ts and src/text.ts with everything from §0 and §20, plus the locked copy of §6 and §7.
2. Styles: tokens.css (§2), fonts.css (§3, loading from /fonts/ with the fallbacks), base.css, and type-tuning.css (§3), imported last in main.tsx.
3. The shared engine: raf.ts, clock.ts (with ?now= support), and the lite-mode and reduced-motion hooks (§17).
4. The persistent chrome: Background (§5, including the ambient canvas), FloatingHearts, ClickHearts, the burst helper, ProgressBar and HeartDefs (§15).
5. The Gate (§6 and "Gate enhancements") and the Intro (§7 and "Intro enhancements"), with the phase state machine in App and the React rules of §0.
6. The song: useSong and MusicButton (§16 and "Song enhancements"). It starts on the gate tap.
7. After the intro, render an empty page that shows only the persistent chrome (the sections come in later phases).

Do not build anything from §8 onward yet. Run the build and fix every error and warning. Reply in at most 8 lines.
```

## Prompt 2 — hero, countdown, letter

```
Build PHASE 2 only, following the attached brief and the structure you already created:
1. Hero (§8) with the Ken Burns backdrop, the entry stagger and the scroll cue, plus the live countdown (§8 "Live countdown") using the clock from engine/clock.ts, including the under-24-hours and after-zero states.
2. The Frame component for photos (§14 "The photo frame", the placeholder tile for missing files, lazy loading, the "developing print" effect from §10). The lightbox itself comes in phase 3; for now a Frame is a button with data-photo that does nothing.
3. The Letter (§9): the polaroid, the six paragraphs, the signature, the envelope and the ink reveal.
4. Reveal and Words components if they do not exist yet.
Render Hero and Letter after the intro, in that order. Do not build anything from §10 onward. Run the build and fix every error and warning. Reply in at most 8 lines.
```

## Prompt 3 — memories, photos, gallery lightbox

```
Build PHASE 3 only, following the attached brief:
1. Memories (§10): kicker, title, lede, the feature photo, the optional days-together pill, the seven-photo timeline with the self-drawing line, the lit diamonds, the two-column layout at 900px and up, parallax and tilt.
2. The Lightbox as a gallery (§14 "Lightbox" and "Gallery mode"): open from every Frame, captions, counter, prev/next, swipe, swipe-down to close, keyboard, focus handling. The hero backdrop is not part of the gallery.
3. Wire every photo to the PHOTOS object in src/config.ts, with alt text, captions and per-photo object-position exactly as in §14.
Render Memories after the Letter. Do not build anything from §11 onward. Run the build and fix every error and warning. Reply in at most 8 lines.
```

## Prompt 4 — wishes, her wish, surprise

```
Build PHASE 4 only, following the attached brief:
1. Wishes (§11): four cards, the exact icons, and the enhancements.
2. Her wish (§11b): textarea, counter, submit, the lantern flight, the thank-you state with her wish in a quote card, the WhatsApp button (with and without WHATSAPP_NUMBER), the saved wish in localStorage inside try/catch, and the reset button.
3. Surprise (§12): the beating heart with its halos, the bloom, the tap behaviour and the word-by-word paragraph.
Render them after Memories in this order: Wishes, Her wish, Surprise. Do not build anything from §13 onward. Run the build and fix every error and warning. Reply in at most 8 lines.
```

## Prompt 5 — finale, fireworks, midnight moment, replay

```
Build PHASE 5 only, following the attached brief:
1. engine/fireworks.ts: the canvas engine exactly as in §13, plus the heart and willow shapes and the backdrop flash from "Finale enhancements".
2. Finale (§13): the rolling 2026 → 2027 digits, the sheen, the closing lines, the fireworks start/stop rules, and Replay (reset everything by remounting with a new session key, as in §0).
3. MidnightMoment (§13b): fires once when the clock from engine/clock.ts crosses NEW_YEAR_AT while the page is open, waits until the gate and intro are done, and never fires if the page was opened after midnight. Hook it to the Countdown's zero state.
Render the Finale last. Run the build and fix every error and warning. Reply in at most 8 lines.
```

## Prompt 6 — audit and hardening

```
Final phase. Re-read the whole project against §19 "Definition of done", §1 (performance, Arabic/RTL and phone pitfalls) and the React rules in §0. Fix every mismatch you find, in particular: StrictMode double effects, leaking rAF subscriptions or observers, per-frame React state, layout shift from images, horizontal scroll at 360px, Arabic text split into letters, the textarea font size, reduced-motion behaviour and lite mode (§17). Check that every Arabic string is character for character as in the brief and lives in src/text.ts. Run the build. Reply with the checklist items you fixed and the ones you could not verify by reading alone, in at most 12 lines.
```

## لو حاجة باظت

```
Fix any build issues with the current code. Do not change any copy, colours or behaviour from the brief. After fixing, list the files you changed.
```
