/**
 * Lightweight bilingual layer (English / Modern Standard Arabic). No
 * dependency — a flat dictionary of UI chrome strings plus a `Localized`
 * shape for content that ships in both languages. Arabic is written in clean
 * فصحى (MSA), a first-class language here, not an afterthought.
 */

import { EG_STRINGS } from '@/lib/i18n.eg';

export type Lang = 'en' | 'ar';

/**
 * How Arabic is written. Fusha is the default; Egyptian colloquial is an
 * opt-in register. Any text without an Egyptian line falls back to Fusha, and
 * scientific citations and legal text stay in Fusha on purpose.
 */
export type ArabicStyle = 'fusha' | 'eg';

export interface Localized {
  en: string;
  ar: string;
  /** Optional Egyptian colloquial line. */
  eg?: string;
}

/** Resolve a bilingual value for the active language and Arabic style. */
export function pick(value: Localized, lang: Lang, style: ArabicStyle = 'fusha'): string {
  if (lang === 'ar' && style === 'eg' && value.eg) return value.eg;
  return value[lang];
}

export const STRINGS = {
  // onboarding (first run)
  welcomeTitle1: { en: 'Welcome to Namflix', ar: 'أهلا بك في نامفلكس' },
  welcomeBody1: {
    en: 'Sleep is a skill. Night after night, the calm, science-backed way.',
    ar: 'النوم مهارة. ليلة بعد ليلة، بالطريقة الهادئة المدعومة بالعلم.',
  },
  welcomeTitle2: { en: 'Sounds & stories', ar: 'أصوات وقصص' },
  welcomeBody2: {
    en: 'Real soundscapes, sleep stories and 8-hour mixes to quiet a racing mind.',
    ar: 'أصوات حقيقية، وقصص نوم، ومزائج 8 ساعات تهدئ العقل المتسارع.',
  },
  welcomeTitle3: { en: 'Tools that work', ar: 'أدوات تنفع فعلا' },
  welcomeBody3: {
    en: 'Breathing, body scans and a 14-night program drawn from CBT-I.',
    ar: 'تنفس، ومسح للجسد، وبرنامج 14 ليلة مستمد من العلاج المعرفي السلوكي للأرق.',
  },
  welcomeStart: { en: 'Start', ar: 'ابدأ' },
  welcomeNext: { en: 'Next', ar: 'التالي' },
  welcomeSkip: { en: 'Skip', ar: 'تخط' },

  // shared
  back: { en: 'back', ar: 'رجوع' },
  whyThisWorks: { en: 'why this works', ar: 'لماذا ينجح هذا' },
  stop: { en: 'tap to stop', ar: 'المس للإيقاف' },
  openYoutube: { en: 'Open in YouTube', ar: 'افتح في يوتيوب' },
  premium: { en: 'Members only', ar: 'للمشتركين' },
  subscribe: { en: 'Subscribe to Unlock', ar: 'اشترك للفتح' },

  // home
  tagline: { en: 'the sky is dimming', ar: 'السماء تخفت' },
  goodNight: { en: 'Good night', ar: 'طابت ليلتك' },
  homeIntro: {
    en: 'Everything here is built to lower arousal and ease you toward sleep — the science-backed way.',
    ar: 'كل ما هنا مصمم لخفض الاستثارة وتيسير نومك — على نحو مدعوم بالعلم.',
  },
  secExpeditions: { en: 'Stargazing Expeditions', ar: 'رحلات تأمل النجوم' },
  secTonight: { en: "Tonight's tools", ar: 'أدوات هذه الليلة' },
  secListen: { en: 'Real sleep sounds & stories', ar: 'أصوات وقصص نوم حقيقية' },
  screenWarmth: { en: 'screen warmth', ar: 'دفء الشاشة' },
  themeColour: { en: 'comfort theme', ar: 'سمة مريحة للعين' },

  toolBoringTitle: { en: 'Boring on Purpose', ar: 'ممل عن قصد' },
  toolBoringSub: {
    en: 'cognitive shuffle • dull stories • slow watching',
    ar: 'خلط ذهني • قصص مملة • مشاهدة بطيئة',
  },
  toolMediaTitle: { en: 'Sleep Media Hub', ar: 'مكتبة النوم الصوتية' },
  toolMediaSub: { en: 'stories • hypnosis • NSDR • 8-hour', ar: 'قصص • تنويم • راحة عميقة • 8 ساعات' },
  toolLogTitle: { en: 'Log Last Night', ar: 'سجل نوم الأمس' },
  toolLogSub: { en: 'sleep diary • efficiency', ar: 'مذكرة نوم • كفاءة' },
  toolBreatheTitle: { en: 'Constellation Tracing', ar: 'تتبع الأبراج' },
  toolBreatheSub: { en: '4·7·8 breathing • Orion', ar: 'تنفس 4·7·8 • الجبار' },
  toolMixerTitle: { en: 'Cosmic Mixer', ar: 'مازج الأصوات الكوني' },
  toolMixerSub: { en: 'blend binaural layers', ar: 'امزج طبقات صوتية' },
  toolWorryTitle: { en: 'Deep Sky Worry Release', ar: 'إطلاق القلق' },
  toolWorrySub: { en: 'let the thought burn away', ar: 'دع الفكرة تحترق وتتلاشى' },
  toolTodoTitle: { en: 'Tomorrow List', ar: 'قائمة الغد' },
  toolTodoSub: { en: 'five minutes of to-dos, then rest', ar: 'خمس دقائق لمهام الغد، ثم الراحة' },
  todoTitle: { en: 'Tomorrow List', ar: 'قائمة الغد' },
  todoSub: {
    en: 'Spend about five minutes writing what you need to do tomorrow — be specific. Once it is written, it does not have to be remembered.',
    ar: 'خصص نحو خمس دقائق لكتابة ما عليك فعله غدا، وكن محددا. ما دام مكتوبا فلا حاجة لتذكره.',
  },
  todoPlaceholder: { en: 'e.g. email the landlord at 10', ar: 'مثلا: مراسلة المالك الساعة 10' },
  todoAdd: { en: '+ another', ar: '+ مهمة أخرى' },
  todoDone: { en: 'It’s on paper', ar: 'صارت على الورق' },
  todoSaved: { en: 'Saved for the morning. You can put it down now.', ar: 'حفظت للصباح. يمكنك تركها الآن.' },
  todoEvidence: {
    en: 'Based on Scullin et al. (2018), Journal of Experimental Psychology: General: people who wrote a specific to-do list for five minutes at bedtime fell asleep faster than those who wrote about tasks already done. Your list stays on this device.',
    ar: 'مستند إلى دراسة سكلن وزملائه (2018) في مجلة Journal of Experimental Psychology: General: من كتبوا قائمة مهام محددة لخمس دقائق قبل النوم غفوا أسرع ممن كتبوا عن مهام أنجزوها. قائمتك تبقى على هذا الجهاز.',
  },

  // boring hub
  boringTitle: { en: 'Boring on Purpose', ar: 'ممل عن قصد' },
  boringSub: {
    en: 'Content engineered to be forgettable. The tired mind stays awake because it stays interested — so here, nothing is worth staying awake for.',
    ar: 'محتوى مصمم كي ينسى. فالعقل المتعب يبقى مستيقظا لأنه يبقى مهتما — وهنا لا شيء يستحق البقاء مستيقظا لأجله.',
  },
  secActivities: { en: 'Wind-down activities', ar: 'أنشطة الاسترخاء' },
  secMind: { en: 'Quiet the mind', ar: 'تهدئة العقل' },
  secBody: { en: 'Settle the body', ar: 'تهدئة الجسد' },
  secStories: { en: 'Deliberately dull stories', ar: 'قصص مملة عن قصد' },
  secWatch: { en: 'Slow, uneventful watching', ar: 'مشاهدة بطيئة بلا أحداث' },
  boringDisclaimer: {
    en: 'These techniques ease sleep onset; they are not a treatment for a sleep disorder. If insomnia persists for weeks, clinician-guided CBT-I is the evidence-based first-line care.',
    ar: 'هذه الأساليب تيسر بدء النوم، وليست علاجا لاضطراب في النوم. وإن استمر الأرق أسابيع، فالعلاج المعرفي السلوكي للأرق بإشراف مختص هو الرعاية الأولى المثبتة.',
  },

  // shuffle
  shuffleTitle: { en: 'The Cognitive Shuffle', ar: 'الخلط الذهني' },
  shuffleLead: {
    en: "You'll see one random, everyday thing at a time. Picture it — plainly, for a moment — then let it dissolve before the next appears.",
    ar: 'سترى شيئا عاديا عشوائيا واحدا في كل مرة. تخيله ببساطة للحظة، ثم دعه يتلاشى قبل أن يظهر التالي.',
  },
  shuffleRule1: { en: "Don't link them into a story.", ar: 'لا تربط بينها في قصة.' },
  shuffleRule2: { en: 'No image is important. Some are dull. Good.', ar: 'لا صورة مهمة. بعضها ممل. وهذا جيد.' },
  shuffleRule3: { en: "If your mind drifts off — that's the point.", ar: 'إن شرد ذهنك، فهذا هو المقصود تماما.' },
  shuffleStart: { en: 'Begin drifting', ar: 'ابدأ الشرود' },
  shuffleHint: { en: 'picture it · let it go · tap to stop', ar: 'تخيله · دعه · المس للإيقاف' },
  shuffleScience: {
    en: "A stream of disconnected images can't assemble into the coherent, alert thinking that keeps you awake — it mimics the scattered imagery your mind produces at natural sleep onset.",
    ar: 'تيار من الصور غير المترابطة لا يستطيع أن ينتظم في تفكير متماسك يقظ يبقيك مستيقظا — بل يحاكي الصور المبعثرة التي ينتجها ذهنك عند بدء النوم الطبيعي.',
  },
  shuffleBasis: {
    en: 'Based on the "cognitive shuffle" (serial diversification) by cognitive scientist Luc Beaudoin. Early evidence is promising; it is low-risk to try.',
    ar: 'مبني على «الخلط الذهني» (التنويع المتسلسل) للعالم المعرفي لوك بودوان. الأدلة المبكرة واعدة، وتجربته منخفضة المخاطر.',
  },

  // count
  countTitle: { en: 'The Descending Count', ar: 'العد التنازلي' },
  countLead: {
    en: 'A single number, slowly, from 200 down to one. Say each in your head and let the gaps grow long. There is nothing to reach — the point is the monotony.',
    ar: 'رقم واحد، ببطء، من مئتين تنازليا إلى الواحد. قل كلا منها في ذهنك ودع الفواصل تطول. لا شيء تبلغه — فالمقصود هو الرتابة.',
  },
  countStart: { en: 'Begin counting', ar: 'ابدأ العد' },
  countHint: { en: 'say it in your head · slowly · tap to stop', ar: 'قله في ذهنك · ببطء · المس للإيقاف' },
  countScience: {
    en: 'A slow, predictable count starves the mind of the stimulating narrative thoughts that drive arousal. When it starts to bore you, it is working.',
    ar: 'العد البطيء المتوقع يجوع العقل من الأفكار المثيرة التي تذكي الاستثارة. وحين يبدأ يملك، فهو يعمل.',
  },
  countBasis: {
    en: 'Honest caveat: in one Oxford study (Harvey & Payne, 2002) plain counting underperformed vivid imagery — use this as a simple fallback.',
    ar: 'تنبيه أمين: في دراسة من أكسفورد (هارفي وباين، 2002) كان العد المجرد أقل فاعلية من التخيل الحي — فاستخدمه خيارا احتياطيا بسيطا.',
  },

  // imagery
  imageryTitle: { en: 'Imagery Distraction', ar: 'التشتيت بالتخيل' },
  imageryLead: {
    en: "One calm, unremarkable place, explored slowly — sense by sense. Let each line settle into a picture before the next appears. You don't have to try; just notice.",
    ar: 'مكان واحد هادئ عادي، تستكشفه ببطء — حاسة بحاسة. دع كل سطر يستقر صورة قبل أن يظهر التالي. لا يلزمك أن تجتهد؛ فقط لاحظ.',
  },
  imageryStart: { en: 'Walk down to the shore', ar: 'انزل إلى الشاطئ' },
  imageryHint: { en: 'see it slowly · no rush · tap to stop', ar: 'شاهده ببطء · دون عجلة · المس للإيقاف' },
  imageryScience: {
    en: 'Filling the mind with absorbing-but-neutral imagery crowds out the worry and planning that keep you awake — and it beats plain distraction or counting.',
    ar: 'ملء الذهن بصور جاذبة لكنها محايدة يزاحم القلق والتخطيط اللذين يبقيانك مستيقظا — وهو يتفوق على التشتيت المجرد أو العد.',
  },
  imageryBasis: {
    en: 'Based on imagery distraction, tested in a controlled study by Harvey & Payne (2002). One of the better-evidenced techniques here.',
    ar: 'مبني على التشتيت بالتخيل، الذي اختبر في دراسة محكمة (هارفي وباين، 2002). وهو من أقوى الأساليب هنا دليلا.',
  },

  // paradox
  paradoxTitle: { en: 'Try to Stay Awake', ar: 'حاول أن تبقى مستيقظا' },
  paradoxCue1: { en: 'Lie still. Let your eyes close, or rest them half-open.', ar: 'استلق ساكنا. دع عينيك تغمضان، أو أرحهما نصف مفتوحتين.' },
  paradoxCue2: { en: 'Gently try to stay awake — without moving, without effort.', ar: 'حاول بلطف أن تبقى مستيقظا — دون حركة، دون جهد.' },
  paradoxCue3: { en: "Don't try to sleep. You are simply keeping a soft watch.", ar: 'لا تحاول أن تنام. أنت فقط تبقي يقظة هادئة.' },
  paradoxCue4: { en: "If sleep starts to come, that is fine. You weren't chasing it.", ar: 'وإن بدأ النوم يأتي، فلا بأس. لم تكن تسعى خلفه.' },
  paradoxScience: {
    en: 'Trying to fall asleep creates pressure to perform — and that effort keeps you alert. Gently trying to stay awake removes the effort, and sleep tends to arrive on its own.',
    ar: 'محاولة النوم تخلق ضغطا كي «تنجح» — وهذا الجهد يبقيك متنبها. أما محاولة البقاء مستيقظا بلطف فتزيل الجهد، فيأتي النوم من تلقاء نفسه.',
  },
  paradoxBasis: {
    en: 'Paradoxical intention — a recognised CBT-I technique with randomised-trial support for easing sleep-effort and bedtime anxiety.',
    ar: 'النية المتناقضة — أسلوب معترف به في العلاج المعرفي السلوكي للأرق، وله دعم من تجارب عشوائية في تخفيف جهد النوم وقلق ما قبل النوم.',
  },

  // the descent → "Your Path Tonight" / "مسارك الليلة" (adaptive per state)
  descentTitle: { en: 'Your Path Tonight', ar: 'مسارك الليلة' },
  descentSub: {
    en: 'A single guided journey that dims as you go — matched to how tonight feels.',
    ar: 'رحلة موجهة واحدة تخفت وأنت تسير فيها — مفصلة على حال ليلتك.',
  },
  descentQuestion: { en: "What's keeping you up tonight?", ar: 'ما الذي يبقيك مستيقظا الليلة؟' },
  descentBegin: { en: 'Begin', ar: 'ابدأ الرحلة' },
  descentEnd: { en: 'end', ar: 'إنهاء' },
  descentHint: { en: 'follow gently · tap to end', ar: 'اتبع بلطف · المس للإنهاء' },
  descentHaptics: { en: 'gentle taps guide your breath', ar: 'نبضات خفيفة توجه أنفاسك' },
  descentDoneTitle: { en: 'You’ve arrived', ar: 'لقد وصلت' },
  descentDoneSub: {
    en: 'Stay here as long as you like. Keep a sound playing, or drift in silence.',
    ar: 'ابق هنا ما شئت. دع صوتا يعمل، أو اسرح في الصمت.',
  },
  descentKeepSound: { en: 'Keep rain playing', ar: 'أبق المطر يعمل' },
  descentSilence: { en: 'Drift in silence', ar: 'اسرح في الصمت' },
  bIn: { en: 'breathe in', ar: 'شهيق' },
  bHold: { en: 'hold', ar: 'أمسك' },
  bOut: { en: 'release', ar: 'زفير' },
  toolDescentTitle: { en: 'Your Path Tonight', ar: 'مسارك الليلة' },
  toolDescentSub: {
    en: 'your guided journey into sleep, tailored tonight',
    ar: 'رحلتك الموجهة إلى النوم، مفصلة هذه الليلة',
  },

  // tabs
  tabHome: { en: 'Home', ar: 'الرئيسية' },
  tabMethods: { en: 'Methods', ar: 'الأساليب' },
  tabListen: { en: 'Listen', ar: 'استمع' },
  tabTools: { en: 'Tools', ar: 'أدوات' },

  // methods library
  methodsTitle: { en: 'The Sleep Methods Library', ar: 'مكتبة أساليب النوم' },
  methodsSub: {
    en: 'Every practical, research-backed way to fall asleep and treat insomnia — with the evidence behind each one.',
    ar: 'كل طريقة عملية مدعومة بالأبحاث للنوم وعلاج الأرق — مع الدليل وراء كل منها.',
  },
  methodHow: { en: 'How to do it', ar: 'كيف تطبقها' },
  methodEvidence: { en: 'The evidence', ar: 'الدليل العلمي' },
  methodOpen: { en: 'Open the tool', ar: 'افتح الأداة' },
  methodOpenLocked: { en: 'Open the tool (Premium)', ar: 'افتح الأداة (بريميوم)' },
  methodsDisclaimer: {
    en: 'Educational, evidence-informed content — not medical advice. Persistent insomnia warrants clinician-guided CBT-I.',
    ar: 'محتوى تعليمي قائم على الأدلة — وليس نصيحة طبية. الأرق المستمر يستدعي علاجا معرفيا سلوكيا بإشراف مختص.',
  },

  // tools screen
  toolsTitle: { en: 'Guided tools', ar: 'أدوات موجهة' },
  toolsSub: {
    en: 'Interactive practices you can start right now.',
    ar: 'ممارسات تفاعلية يمكنك بدؤها الآن.',
  },
  toolCountTitle: { en: 'The Descending Count', ar: 'العد التنازلي' },
  toolCountSub: { en: 'slow, monotone counting', ar: 'عد بطيء رتيب' },
  toolShuffleTitle: { en: 'The Cognitive Shuffle', ar: 'الخلط الذهني' },
  toolShuffleSub: { en: 'random, unconnected images', ar: 'صور عشوائية غير مترابطة' },
  toolImageryTitle: { en: 'Imagery Distraction', ar: 'التشتيت بالتخيل' },
  toolImagerySub: { en: 'one calm, neutral scene', ar: 'مشهد واحد هادئ محايد' },
  toolParadoxTitle: { en: 'Try to Stay Awake', ar: 'حاول أن تبقى مستيقظا' },
  toolParadoxSub: { en: 'paradoxical intention', ar: 'النية المتناقضة' },

  toolPmrTitle: { en: 'Muscle Release', ar: 'ترخية العضلات' },
  toolPmrSub: { en: 'tense · release, feet to face', ar: 'شد وإرخاء من القدمين إلى الوجه' },
  toolBodyscanTitle: { en: 'Body Scan', ar: 'مسح الجسد' },
  toolBodyscanSub: { en: 'slow attention through the body', ar: 'انتباه بطيء يجول في الجسد' },
  toolGroundTitle: { en: 'Senses in the Dark', ar: 'حواس في العتمة' },
  toolGroundSub: { en: '4·3·2·1 sensory grounding', ar: 'تأريض حسي 4·3·2·1' },
  toolsGroupJourneys: { en: 'Guided journeys', ar: 'رحلات موجهة' },
  toolsGroupMind: { en: 'Quiet the mind', ar: 'تهدئة العقل' },
  toolsGroupBody: { en: 'Relax the body', ar: 'إرخاء الجسد' },
  toolsNeedQuestion: { en: 'What do you need right now?', ar: 'ماذا تحتاج الآن؟' },
  toolsFilterAll: { en: 'All', ar: 'الكل' },
  methodsStrongest: { en: 'Strongest evidence · start here', ar: 'الأقوى علميا · ابدأ من هنا' },
  toolsRecent: { en: 'Used recently', ar: 'استخدمتها مؤخرا' },

  // progressive muscle relaxation
  pmrTitle: { en: 'Muscle Release', ar: 'ترخية العضلات' },
  pmrLead: {
    en: 'Tense each muscle group for a few seconds, then let go and feel it soften. We move slowly from the feet up to the face.',
    ar: 'شد كل مجموعة عضلية لبضع ثوان، ثم أرخها واشعر بها تلين. ننتقل ببطء من القدمين حتى الوجه.',
  },
  pmrStart: { en: 'Begin releasing', ar: 'ابدأ الترخية' },
  pmrHint: { en: 'tense · release · tap to stop', ar: 'شد · أرخ · المس للإيقاف' },

  // body scan
  bodyscanTitle: { en: 'Body Scan', ar: 'مسح الجسد' },
  bodyscanLead: {
    en: 'Rest your attention on one part of the body at a time, and let it soften as you pass. No effort, no tensing — just slow, kind noticing, from the toes to the crown.',
    ar: 'ثبت انتباهك على جزء واحد من الجسد في كل مرة، ودعه يلين وأنت تمر به. لا جهد ولا شد — مجرد ملاحظة بطيئة رقيقة، من أصابع القدمين إلى قمة الرأس.',
  },
  bodyscanStart: { en: 'Begin the scan', ar: 'ابدأ المسح' },
  bodyscanHint: { en: 'follow slowly · tap to stop', ar: 'تابع ببطء · المس للإيقاف' },

  // sensory grounding
  groundTitle: { en: 'Senses in the Dark', ar: 'حواس في العتمة' },
  groundLead: {
    en: 'An eyes-closed version of sensory grounding. Move through your senses one by one — each time you truly notice something, tap the screen. Anchoring attention in the body pulls it out of racing thought.',
    ar: 'نسخة مغمضة العينين من التأريض الحسي. تنقل بين حواسك واحدة تلو الأخرى — وكلما لاحظت شيئا حقا، المس الشاشة. تثبيت الانتباه في الجسد يسحبه من دوامة الأفكار.',
  },
  groundStart: { en: 'Begin grounding', ar: 'ابدأ التأريض' },
  groundTapHint: { en: 'tap for each thing you notice', ar: 'المس عند كل شيء تلاحظه' },
  groundDone: { en: 'You are here, in your bed.', ar: 'أنت هنا، في سريرك.' },
  groundDoneSub: {
    en: 'Stay with the last sensation. Repeat, or drift.',
    ar: 'ابق مع الإحساس الأخير. أعد الجولة، أو انسب نحو النوم.',
  },
  groundAgain: { en: 'Once more', ar: 'مرة أخرى' },

  // morning check-in
  checkinGreeting: { en: 'About last night', ar: 'عن ليلة أمس' },
  checkinUsed: { en: 'Last night you used:', ar: 'استخدمت البارحة:' },
  checkinQuestion: { en: 'How easily did you fall asleep?', ar: 'كيف كان دخولك في النوم؟' },
  checkinEasy: { en: 'Easily', ar: 'بسهولة' },
  checkinSlow: { en: 'Took a while', ar: 'بعد وقت' },
  checkinHard: { en: 'With difficulty', ar: 'بصعوبة' },
  checkinThanks: { en: 'Noted. Your map is learning you.', ar: 'سجلت. خريطتك تتعلمك.' },
  checkinSeeMap: { en: 'See what works for you ←', ar: '← شاهد ما ينفع معك' },

  // insights — the personal map
  insightsTitle: { en: 'What Works for Me', ar: 'ماذا ينفع معي' },
  insightsSub: {
    en: 'Your own record — which practices actually preceded easy nights.',
    ar: 'سجلك أنت — أي الممارسات سبقت فعلا لياليك السهلة.',
  },
  insightsEmpty: {
    en: 'Use any tool at night, then answer the one-question morning check-in. Within a few nights, your personal map starts forming here.',
    ar: 'استخدم أي أداة ليلا، ثم أجب عن سؤال الصباح الواحد. خلال ليال قليلة تبدأ خريطتك الشخصية بالتشكل هنا.',
  },
  insightsWorks: { en: 'Your record', ar: 'سجلك' },
  insightsNights: { en: 'rated nights:', ar: 'ليال مقيمة:' },
  insightsGathering: { en: 'Still gathering', ar: 'قيد التجميع' },
  insightsHistory: { en: 'Recent nights', ar: 'الليالي الأخيرة' },
  insightsHonesty: {
    en: 'Honest note: these are your personal correlations, not clinical proof — many things shape a night. But your own repeated pattern is the most relevant signal you have.',
    ar: 'ملاحظة صادقة: هذه ارتباطات شخصية لا إثبات سريري — فأشياء كثيرة تشكل ليلتك. لكن نمطك المتكرر هو أوثق إشارة تملكها.',
  },
  toolInsightsTitle: { en: 'What Works for Me', ar: 'ماذا ينفع معي' },
  toolInsightsSub: { en: 'your personal sleep map', ar: 'خريطة نومك الشخصية' },

  // 14 nights program
  programTitle: { en: '14 Nights', ar: '14 ليلة' },
  programSub: {
    en: 'A self-guided miniature of CBT-I — one small step per night.',
    ar: 'نسخة مصغرة ذاتية من العلاج المعرفي السلوكي للأرق — خطوة صغيرة كل ليلة.',
  },
  programIntro: {
    en: 'CBT-I is the first-line treatment for chronic insomnia — recommended before sleeping pills. Over 14 nights you will build its core habits, one per night: measuring, anchoring your rhythm, retraining the bed, calming body and mind, then writing your own protocol.',
    ar: 'العلاج المعرفي السلوكي هو العلاج الأول للأرق المزمن — ويوصى به قبل الحبوب المنومة. عبر 14 ليلة ستبني عاداته الأساسية، واحدة كل ليلة: القياس، وتثبيت الإيقاع، وإعادة تدريب السرير، وتهدئة الجسد والعقل، ثم كتابة بروتوكولك الخاص.',
  },
  programStart: { en: 'Begin night one', ar: 'ابدأ الليلة الأولى' },
  programMarkDone: { en: 'Mark tonight done', ar: 'أتممت هذه الليلة' },
  programDone: { en: 'Done ✓', ar: 'تمت ✓' },
  programOpenTool: { en: 'Open the tool', ar: 'افتح الأداة' },
  programPacing: {
    en: 'One night unlocks per day — the pacing itself is part of the method.',
    ar: 'تفتح ليلة واحدة كل يوم — فالإيقاع نفسه جزء من المنهج.',
  },
  programDisclaimer: {
    en: 'Educational, evidence-informed content — not medical care. If insomnia persists most nights beyond a month, see a clinician for full CBT-I.',
    ar: 'محتوى تعليمي قائم على الأدلة — وليس رعاية طبية. إن استمر الأرق معظم الليالي بعد شهر فراجع مختصا لعلاج كامل.',
  },
  toolProgramTitle: { en: '14 Nights', ar: '14 ليلة' },
  toolProgramSub: { en: 'a guided CBT-I journey', ar: 'رحلة موجهة في العلاج السلوكي' },

  // mixer
  mixerTitle: { en: 'Sound Mixer', ar: 'مازج الأصوات' },
  mixerSub: {
    en: 'Blend up to three sounds, each with its own volume.',
    ar: 'امزج حتى ثلاثة أصوات، لكل مستواه الخاص.',
  },
  mixerAddLayer: { en: '+ Add a sound', ar: '+ أضف صوتا' },
  mixerClosePicker: { en: 'Close list', ar: 'أغلق القائمة' },
  mixerPlay: { en: 'Play', ar: 'تشغيل' },
  mixerPause: { en: 'Pause', ar: 'إيقاف مؤقت' },
  mixPresetStorm: { en: 'Rain + campfire', ar: 'مطر + نار مخيم' },
  mixPresetNight: { en: 'Crickets + brown noise', ar: 'صراصير + ضوضاء بنية' },
  mixPresetShore: { en: 'Waves + wind', ar: 'أمواج + ريح' },
  toolMixerNewSub: { en: 'blend rain, fire, noise…', ar: 'امزج المطر والنار والضوضاء…' },

  // autogenic training
  autogenicTitle: { en: 'Heavy & Warm', ar: 'ثقل ودفء' },
  autogenicLead: {
    en: 'Autogenic training (Schultz, 1930s): repeat each phrase inwardly, slowly, and let the body follow the words. Heaviness, then warmth, then calm — a standard relaxation therapy for insomnia.',
    ar: 'التدريب الذاتي (شولتز، الثلاثينيات): ردد كل عبارة في داخلك ببطء، ودع الجسد يتبع الكلمات. ثقل، ثم دفء، ثم هدوء — علاج استرخاء قياسي للأرق.',
  },
  autogenicStart: { en: 'Begin the phrases', ar: 'ابدأ العبارات' },
  autogenicHint: { en: 'repeat inwardly · tap to stop', ar: 'ردد في داخلك · المس للإيقاف' },
  toolAutogenicTitle: { en: 'Heavy & Warm', ar: 'ثقل ودفء' },
  toolAutogenicSub: { en: 'autogenic self-suggestion', ar: 'إيحاء ذاتي (أوتوجيني)' },

  // sleep window calculator
  windowTitle: { en: 'Your Sleep Window', ar: 'نافذة نومك' },
  windowSub: {
    en: 'Sleep restriction — the most effective single CBT-I component, sized to you.',
    ar: 'تقييد النوم — أنجع مكون منفرد في علاج الأرق، مضبوطا عليك أنت.',
  },
  windowQ1: {
    en: 'How many hours do you actually SLEEP on a typical night? (not time in bed)',
    ar: 'كم ساعة تنامها فعلا في الليلة المعتادة؟ (لا الوقت الذي تقضيه في السرير)',
  },
  windowQ2: { en: 'Your fixed wake-up time — every day:', ar: 'موعد استيقاظك الثابت — كل يوم:' },
  windowResult: { en: 'Your window for this week', ar: 'نافذتك لهذا الأسبوع' },
  windowBed: { en: 'earliest bedtime', ar: 'أبكر موعد للسرير' },
  windowWake: { en: 'wake time', ar: 'موعد الاستيقاظ' },
  windowNotEarlier: {
    en: 'Do not get into bed before this time — even if tired. Sleepy is the signal, not the clock.',
    ar: 'لا تدخل السرير قبل هذا الموعد — حتى لو كنت مرهقا. النعاس هو الإشارة، لا الساعة.',
  },
  windowRulesTitle: { en: 'Weekly tuning', ar: 'الضبط الأسبوعي' },
  windowRule1: {
    en: '• Sleeping through ~90% of your window for a week? Move bedtime 15 minutes earlier.',
    ar: '• نمت نحو 90% من نافذتك أسبوعا كاملا؟ قدم موعد السرير 15 دقيقة.',
  },
  windowRule2: {
    en: '• Lying awake a lot (under ~85%)? Push bedtime 15 minutes later.',
    ar: '• تسهر كثيرا داخلها (أقل من 85%)؟ أخر موعد السرير 15 دقيقة.',
  },
  windowRule3: {
    en: '• Never shrink the window below 5½ hours, and keep the wake time fixed always.',
    ar: '• لا تنقص النافذة عن 5 ساعات ونصف أبدا، وأبق موعد الاستيقاظ ثابتا دائما.',
  },
  windowEvidence: {
    en: 'Spielman et al. (1987); meta-analyses rank sleep restriction as the strongest single CBT-I component. Expect a few sleepier days at first — that pressure is the mechanism.',
    ar: 'سبيلمان وزملاؤه (1987)؛ وتصنف التحليلات التلوية تقييد النوم أقوى مكون منفرد في العلاج. توقع أياما أولى أكثر نعاسا — فهذا الضغط هو آلية العلاج نفسها.',
  },
  windowDisclaimer: {
    en: 'Not for people with epilepsy, bipolar disorder, or jobs where daytime sleepiness is dangerous (driving, heavy machinery) — consult a clinician first.',
    ar: 'لا يناسب المصابين بالصرع أو الاضطراب ثنائي القطب، ولا أصحاب الأعمال التي يخطر فيها نعاس النهار (قيادة، آلات ثقيلة) — استشر مختصا أولا.',
  },
  toolWindowTitle: { en: 'Your Sleep Window', ar: 'نافذة نومك' },
  toolWindowSub: { en: 'sleep-restriction calculator', ar: 'حاسبة تقييد النوم' },

  // links row (home footer)
  privacyLink: { en: 'Privacy policy', ar: 'سياسة الخصوصية' },

  // listen shortcut
  surpriseMe: { en: 'Play something for me', ar: 'شغّل لي شيئا' },
  favoritesRow: { en: 'Your favourites', ar: 'مفضلتك' },

  // night rescue — the 3 a.m. mode
  toolRescueTitle: { en: 'Night Rescue', ar: 'الإنقاذ الليلي' },
  toolRescueSub: { en: 'woke at 3 a.m.? start here', ar: 'استيقظت في منتصف الليل؟ ابدأ هنا' },
  rescueEntryTitle: { en: 'Awake in the middle of the night?', ar: 'مستيقظ في منتصف الليل؟' },
  rescueEntrySub: {
    en: 'A near-dark mode that walks you back to sleep.',
    ar: 'وضع شبه مظلم يرافقك عائدا إلى النوم.',
  },
  rescueTapHint: { en: 'tap to continue', ar: 'المس للمتابعة' },
  rescueAsk: { en: 'What does this moment feel like?', ar: 'كيف تبدو هذه اللحظة؟' },
  rescueStimulusTitle: { en: 'The 20-minute rule', ar: 'قاعدة العشرين دقيقة' },
  rescueOtherPaths: { en: 'Show the other paths', ar: 'أرني المسارات الأخرى' },

  // media / player
  mediaTitle: { en: 'Sounds that help you sleep', ar: 'أصوات تساعدك على النوم' },
  mediaSub: {
    en: 'Real, long-form ambient sound — plays instantly, loops all night.',
    ar: 'صوت محيطي حقيقي طويل — يعمل فورا ويتكرر طوال الليل.',
  },
  sleepTimer: { en: 'Sleep timer', ar: 'مؤقت النوم' },
  timerOffShort: { en: 'Off', ar: 'بدون' },
  addLayer: { en: 'Layer another sound', ar: 'أضف صوتًا فوقه' },
  layerSheetTitle: { en: 'Pick a sound to play with it', ar: 'اختر صوتًا يعمل معه' },
  layerSheetNote: { en: 'Both open in the mixer, where you can set each one\'s volume.', ar: 'سيُفتح الصوتان معًا في الخلاط، وتضبط صوت كل واحد منهما.' },
  prevSound: { en: 'Previous sound', ar: 'الصوت السابق' },
  nextSound: { en: 'Next sound', ar: 'الصوت التالي' },
  screenAutoOff: { en: 'The screen goes dark by itself after a minute untouched', ar: 'تنطفئ الشاشة وحدها بعد دقيقة دون لمس' },
  volume: { en: 'Volume', ar: 'مستوى الصوت' },
  timerFades: { en: 'Fades out in {n} min', ar: 'يخفت ويتوقف بعد {n} دقيقة' },
  minShort: { en: 'min', ar: 'د' },
  hourShort: { en: 'h', ar: 'س' },
  timerLeft: { en: 'Fades out gently · stops in {n} min', ar: 'يخفت تدريجيا · يتوقف بعد {n} دقيقة' },
  screenOff: { en: 'Screen off', ar: 'إطفاء الشاشة' },
  // sleep radio — curated channels that rotate on their own
  radioHeading: { en: 'Sleep Radio', ar: 'راديو النوم' },
  radioSub: {
    en: 'Tap a channel — it walks through its sounds for you, all night.',
    ar: 'اضغط قناة، فتعمل تلقائيا طوال الليل وتتنقل بين الأصوات وحدها.',
  },
  radioOn: { en: 'ON AIR', ar: 'يعمل الآن' },

  // night screen — dark companion with no clock on purpose
  nightEntry: { en: 'Night Screen', ar: 'شاشة الليل' },
  nightEntrySub: {
    en: 'A dark, quiet screen for when you wake — no clock to watch',
    ar: 'شاشة مظلمة هادئة لحظة الاستيقاظ، بلا ساعة تراقبها',
  },
  nightBreatheHint: {
    en: 'Breathe with the light. In as it grows, out as it fades.',
    ar: 'تنفس مع الضوء: شهيق حين يكبر، وزفير حين يخفت.',
  },
  nightNothingPlaying: { en: 'Nothing playing', ar: 'لا يوجد صوت يعمل' },
  nightPlayRain: { en: 'Play soft rain', ar: 'شغّل مطرا هادئا' },
  nightNeedHelp: { en: 'Can’t get back to sleep?', ar: 'لا تستطيع العودة للنوم؟' },
  nightShowControls: { en: 'Show controls', ar: 'إظهار الأزرار' },

  tapToWake: { en: 'tap to wake screen', ar: 'المس لإيقاظ الشاشة' },
  audioError: { en: "This sound couldn't load — check your connection.", ar: 'تعذر تحميل هذا الصوت — تحقق من اتصالك.' },
  retry: { en: 'Try again', ar: 'حاول مرة أخرى' },
  play: { en: 'Play', ar: 'تشغيل' },
  pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
  addFavorite: { en: 'Add to favourites', ar: 'أضف إلى المفضلة' },
  removeFavorite: { en: 'Remove from favourites', ar: 'أزل من المفضلة' },

  // breathe screen
  breatheIn: { en: 'Breathe in', ar: 'شهيق' },
  breatheHold: { en: 'Hold', ar: 'أمسك' },
  breatheOut: { en: 'Release', ar: 'زفير' },
  breatheHint: { en: '4 · 7 · 8 — follow the light', ar: '4 · 7 · 8 — اتبع الضوء' },

  // worry screen
  worryTitle: { en: 'Deep Sky', ar: 'سماء عميقة' },
  worrySub: { en: 'name the thought, then let it burn away', ar: 'سم الفكرة، ثم دعها تحترق وتتلاشى' },
  worryPlaceholder: { en: "what's keeping you awake?", ar: 'ما الذي يبقيك مستيقظا؟' },
  worryRelease: { en: 'Release', ar: 'أطلقها' },

  codeResent: { en: 'A new code is on its way.', ar: 'رمز جديد في الطريق إليك.' },

  // premium / plans
  premiumTitle: { en: 'Namflix Premium', ar: 'نامفلكس بريميوم' },
  premiumSub: {
    en: 'Every tool stays free. Members get the full program, every sound and the guided journey.',
    ar: 'كل الأدوات تبقى مجانية. والمشتركون يحصلون على البرنامج كاملا وكل الأصوات والرحلة الموجهة.',
  },
  // what the subscription actually buys — Apple requires the purchase screen to
  // describe this next to the price (Guideline 3.1.2(c) / 2.3.2)
  premiumIncludes: { en: 'Every plan includes', ar: 'كل باقة تشمل' },
  premiumFeat1: {
    en: 'All 40+ sleep sounds, favourites and a 3-layer mixer',
    ar: 'كل الأصوات (40+)، والمفضلة، ومازج من 3 طبقات',
  },
  premiumFeat2: {
    en: 'The full 14-night CBT-I program — nights 4 to 14',
    ar: 'برنامج الـ14 ليلة كاملا — من الليلة 4 إلى 14',
  },
  premiumFeat3: {
    en: 'Your Path Tonight, sleep stories and personal insights',
    ar: '«مسارك الليلة»، وقصص النوم، وتحليلك الشخصي',
  },
  premiumFeat4: {
    en: 'No tracking — restore it on any of your devices',
    ar: 'بلا تتبع — استعده على أي جهاز من أجهزتك',
  },
  planMonthly: { en: 'Monthly', ar: 'شهري' },
  planYearly: { en: 'Yearly', ar: 'سنوي' },
  planLifetime: { en: 'Lifetime', ar: 'مدى الحياة' },
  perMonth: { en: '/mo', ar: '/شهر' },
  perYear: { en: '/yr', ar: '/سنة' },
  // Savings copy is assembled around a number DERIVED from two live StoreKit
  // prices (see `yearlySavingsPct` in app/premium.tsx). The percentage is never
  // written by hand, so it cannot drift out of date when prices change.
  savePrefix: { en: 'Save', ar: 'وفر' },
  vsMonthly: { en: 'vs paying monthly', ar: 'عن الدفع الشهري' },
  planLifetimePaidNote: {
    en: 'One payment. Yours for good — no renewal.',
    ar: 'دفعة واحدة. لك إلى الأبد — بلا تجديد.',
  },
  planPaidCta: { en: 'Choose plan', ar: 'اختر الباقة' },
  premiumActive: { en: 'You’re on Lifetime — everything is unlocked. Rest easy.', ar: 'أنت على باقة مدى الحياة — كل شيء مفتوح. نم مطمئنا.' },
  premiumEntry: { en: 'Unlock every method and sound', ar: 'افتح كل الأساليب والأصوات' },
  premiumBadge: { en: 'PREMIUM', ar: 'بريميوم' },
  bestValue: { en: 'BEST VALUE', ar: 'الأفضل قيمة' },
  restorePurchases: { en: 'Restore purchases', ar: 'استرجاع المشتريات' },
  redeemCode: { en: 'Redeem a code', ar: 'استخدام رمز' },
  redeemDone: {
    en: 'Code accepted — everything is unlocked.',
    ar: 'تم قبول الرمز — كل شيء مفتوح الآن.',
  },
  redeemNone: {
    en: 'No code was redeemed.',
    ar: 'لم يستخدم أي رمز.',
  },
  redeemAndroid: {
    en: 'Open the Play Store, tap your profile, then Payments and subscriptions → Redeem code.',
    ar: 'افتح متجر Play، واضغط صورتك، ثم المدفوعات والاشتراكات ← استخدام رمز.',
  },
  restorePrompt: {
    en: 'Reinstalled, or on a new phone? Your subscription is tied to your store account.',
    ar: 'أعدت التثبيت أو انتقلت إلى هاتف جديد؟ اشتراكك مرتبط بحساب المتجر.',
  },
  termsOfUse: { en: 'Terms of Use', ar: 'شروط الاستخدام' },
  // free-trial copy. Only rendered when the store actually reports a trial —
  // `trialThen` is completed with the real billed price by `trialLabel()`.
  trialThen: { en: 'free, then', ar: 'مجانا، ثم' },
  trialUnitDay: { en: 'days', ar: 'أيام' },
  trialUnitDay1: { en: 'day', ar: 'يوم' },
  trialUnitWeek: { en: 'weeks', ar: 'أسابيع' },
  trialUnitWeek1: { en: 'week', ar: 'أسبوع' },
  trialUnitMonth: { en: 'months', ar: 'أشهر' },
  trialUnitMonth1: { en: 'month', ar: 'شهر' },
  trialUnitYear: { en: 'years', ar: 'سنوات' },
  trialUnitYear1: { en: 'year', ar: 'سنة' },
  trialDisclosure: {
    en: 'The free trial converts to a paid subscription automatically unless you cancel at least 24 hours before it ends. Cancel anytime in your App Store account settings.',
    ar: 'تتحول التجربة المجانية إلى اشتراك مدفوع تلقائيا ما لم تلغها قبل انتهائها بـ24 ساعة على الأقل. يمكنك الإلغاء في أي وقت من إعدادات حساب App Store.',
  },
  subDisclosure: {
    en: 'Payment is charged to your Apple ID. Subscriptions renew automatically unless cancelled at least 24 hours before the period ends. Manage or cancel anytime in your App Store account settings.',
    ar: 'يخصم المبلغ من حساب Apple ID. يتجدد الاشتراك تلقائيا ما لم يلغ قبل 24 ساعة على الأقل من نهاية المدة. يمكنك الإدارة أو الإلغاء في أي وقت من إعدادات حساب App Store.',
  },
  restoreNone: { en: 'No previous purchase found.', ar: 'لم نجد أي عملية شراء سابقة.' },
  purchaseFailed: { en: 'Purchase could not be completed. Please try again.', ar: 'تعذر إتمام الشراء. من فضلك حاول مرة أخرى.' },

  // paywall exit
  notNow: { en: 'Not now — keep looking around', ar: 'لاحقا — أكمل التصفح' },

  // locked content
  lockTitle: { en: 'This one is for members', ar: 'هذا المحتوى للمشتركين' },
  membersOnly: { en: 'Members', ar: 'للمشتركين' },
  lockSub: {
    en: 'Open it with Premium — everything unlocked.',
    ar: 'افتحه مع بريميوم — كل المحتوى مفتوح.',
  },
  unlockWithPremium: { en: 'Unlock with Premium', ar: 'افتحه مع بريميوم' },

  // descent rationale
  descentWhy: { en: 'Why this path', ar: 'لماذا هذا المسار' },

  // voluntary support (tip jar) — unlocks nothing, ever
  supportSection: { en: 'Support', ar: 'الدعم' },
  supportCardTitle: { en: 'Keep Namflix free', ar: 'أبق نامفلكس مجانيا' },
  supportCardSub: {
    en: 'no ads, no tracking — support it if it helped',
    ar: 'بلا إعلانات ولا تتبع — ادعمه إن نفعك',
  },
  supportTitle: { en: 'Support Namflix', ar: 'ادعم نامفلكس' },
  supportIntro: {
    en: 'Namflix has no ads, no trackers, and nothing that watches you at 3 a.m. It is built and paid for by one person.',
    ar: 'نامفلكس بلا إعلانات ولا أدوات تتبع، ولا شيء يراقبك في الثالثة فجرا. يبنيه ويتحمل تكاليفه شخص واحد.',
  },
  supportWhy: {
    en: 'What your support pays for',
    ar: 'ما الذي يذهب إليه دعمك',
  },
  supportWhyBody: {
    en: 'Audio hosting and streaming, developer fees, and the hours behind each new evidence-based tool.',
    ar: 'استضافة الأصوات وبثها، ورسوم النشر، والساعات وراء كل أداة جديدة قائمة على الأدلة.',
  },
  supportCta: { en: 'Buy me a coffee', ar: 'ادعمني بفنجان قهوة' },
  supportOpensBrowser: {
    en: 'Opens ko-fi.com in your browser. Any amount, once — no subscription.',
    ar: 'يفتح ko-fi.com في متصفحك. أي مبلغ، مرة واحدة — بلا اشتراك.',
  },
  supportUnlocksNothing: {
    en: 'This unlocks nothing. Everything you already have stays yours, and nothing in the app is hidden behind a donation.',
    ar: 'هذا لا يفتح أي ميزة. ما لديك يبقى لك، ولا شيء في التطبيق محجوب خلف تبرع.',
  },
  supportNoObligation: {
    en: 'If money is tight, skip this — telling one person who cannot sleep about the app helps just as much.',
    ar: 'إن كان الوضع ضيقا فتجاوز هذا — أن تخبر شخصا يعاني الأرق عن التطبيق يعينني بالقدر نفسه.',
  },
  // health disclaimer — the app cites studies and sits in Health & Fitness, so
  // Apple 1.4.1 wants a visible "see a clinician" reminder, not a buried one
  medicalDisclaimer: {
    en: 'Namflix offers evidence-based education and self-help, not medical care. It does not diagnose or treat, and it is not a substitute for a clinician — if sleep problems persist or you take sleep medication, speak to a doctor.',
    ar: 'يقدم نامفلكس محتوى تعليميا ومساعدة ذاتية قائمة على الأدلة، وليس رعاية طبية. لا يشخص ولا يعالج، ولا يغني عن الطبيب — إن استمرت مشكلات النوم أو كنت تتناول أدوية للنوم فاستشر طبيبا.',
  },
  contactSupport: { en: 'Contact support', ar: 'تواصل مع الدعم' },
  contactFailed: {
    en: 'Could not open mail. Write to Namflix.sleep@gmail.com',
    ar: 'تعذر فتح البريد. راسلنا على Namflix.sleep@gmail.com',
  },
  supportFailed: {
    en: 'Could not open the link. Try again from your browser: ko-fi.com/muhammedatef98',
    ar: 'تعذر فتح الرابط. جرب من متصفحك: ko-fi.com/muhammedatef98',
  },

  // settings hub
  settingsTitle: { en: 'Settings', ar: 'الإعدادات' },
  settingsSub: { en: 'Reminders, downloads and the basics.', ar: 'التذكيرات والتنزيلات والأساسيات.' },
  settingsLink: { en: 'Settings', ar: 'الإعدادات' },
  appearanceSection: { en: 'Appearance', ar: 'المظهر' },
  aboutSection: { en: 'About Namflix', ar: 'عن نامفليكس' },
  greetMorning: { en: 'Good morning', ar: 'صباح الخير' },
  greetAfternoon: { en: 'Good afternoon', ar: 'طاب يومك' },
  greetEvening: { en: 'Good evening', ar: 'مساء الخير' },
  greetNight: { en: 'Time to rest', ar: 'حان وقت الراحة' },

  // reminders
  remindersTitle: { en: 'Sleep reminders', ar: 'تذكيرات النوم' },
  remindersSub: {
    en: 'Gentle, on-device nudges. No account, nothing leaves your phone.',
    ar: 'تنبيهات لطيفة على جهازك. بلا حساب، ولا شيء يغادر هاتفك.',
  },
  reminderBedtime: { en: 'Wind-down reminder', ar: 'تذكير التهدئة' },
  reminderBedtimeSub: { en: 'A nudge to start easing toward sleep.', ar: 'تنبيه لتبدأ الاسترخاء نحو النوم.' },
  reminderMorning: { en: 'Morning check-in', ar: 'تسجيل الصباح' },
  reminderMorningSub: { en: 'A nudge to log how you slept.', ar: 'تنبيه لتسجل كيف كان نومك.' },
  reminderWeekly: { en: 'Weekly summary', ar: 'ملخص أسبوعي' },
  reminderWeeklySub: {
    en: 'Friday morning: how many good nights you had, next to last week.',
    ar: 'صباح الجمعة: كم ليلة نمت فيها جيدا، مقارنة بالأسبوع الماضي.',
  },
  reminderTime: { en: 'Time', ar: 'الوقت' },
  yourBedtime: { en: 'Your bedtime', ar: 'موعد نومك' },
  yourBedtimeSub: {
    en: 'Your reminders follow it. The sleep-window calculator updates it too.',
    ar: 'تتبعه تذكيراتك، وتحدثه حاسبة نافذة النوم أيضا.',
  },
  reminderWinddown: { en: 'Bedtime is getting close', ar: 'اقتراب موعد النوم' },
  reminderWinddownSub: { en: 'A calm nudge to start winding down.', ar: 'تنبيه هادئ لتبدأ التهدئة.' },
  reminderAt: { en: 'Reminder at', ar: 'التذكير الساعة' },
  minutesBeforeShort: { en: 'min before', ar: 'دقيقة قبله' },
  reminderAtBedtime: { en: 'At bedtime', ar: 'عند موعد النوم' },
  reminderAtBedtimeSub: { en: 'One soft alert when it is time to sleep, every day.', ar: 'تنبيه لطيف واحد حين يحين وقت النوم، كل يوم.' },
  reminderInviteTitle: { en: 'A gentle bedtime reminder?', ar: 'تذكير لطيف بموعد نومك؟' },
  reminderInviteBody: {
    en: 'One quiet notification shortly before your bedtime. Change or turn it off any time in Settings.',
    ar: 'إشعار هادئ واحد قبل موعد نومك بقليل. يمكنك تغييره أو إيقافه متى شئت من الإعدادات.',
  },
  reminderInviteYes: { en: 'Yes, remind me', ar: 'نعم، ذكرني' },
  reminderInviteNo: { en: 'Not now', ar: 'ليس الآن' },
  reminderDenied: {
    en: 'Notifications are off for Namflix. Enable them in your phone settings to use reminders.',
    ar: 'الإشعارات معطلة لنامفلكس. فعّلها من إعدادات هاتفك لاستخدام التذكيرات.',
  },

  // downloads / offline
  download: { en: 'Download', ar: 'تنزيل' },
  downloading: { en: 'Downloading…', ar: 'جار التنزيل…' },
  downloaded: { en: 'Downloaded', ar: 'منزل' },
  downloadRemove: { en: 'Remove download', ar: 'إزالة التنزيل' },
  downloadFailed: { en: 'Download failed. Check your connection.', ar: 'تعذر التنزيل. تحقق من اتصالك.' },
  downloadHint: {
    en: 'Download sounds to play them with no connection — ideal for the middle of the night.',
    ar: 'نزل الأصوات لتشغيلها بلا اتصال — مثالي لمنتصف الليل.',
  },
  downloadsSection: { en: 'Offline sounds', ar: 'أصوات بلا إنترنت' },
  downloadsEmpty: { en: 'No downloads yet.', ar: 'لا تنزيلات بعد.' },
  downloadsClear: { en: 'Clear all downloads', ar: 'مسح كل التنزيلات' },
  offlineBadge: { en: 'Offline', ar: 'بلا نت' },

  // resume
  resumeTitle: { en: 'Pick up where you left off', ar: 'تابع من حيث توقفت' },
  resumeTrack: { en: 'Resume', ar: 'استئناف' },
  resumeMix: { en: 'Resume your blend', ar: 'استئناف مزيجك' },

  // insights summary
  insightsStreak: { en: 'night streak', ar: 'ليلة متتالية' },
  insightsStreakOne: { en: 'night', ar: 'ليلة' },
  insightsWeekly: { en: 'this week', ar: 'هذا الأسبوع' },
  insightsNoData: { en: 'Use a tool tonight to start your map.', ar: 'استخدم أداة الليلة لتبدأ خريطتك.' },
  trendUp: { en: 'Improving', ar: 'في تحسن' },
  trendDown: { en: 'Slipping', ar: 'يتراجع' },
  trendFlat: { en: 'Steady', ar: 'ثابت' },

  // mixer presets
  presetSave: { en: 'Save this blend', ar: 'احفظ هذا المزيج' },
  presetName: { en: 'Name your blend', ar: 'سم مزيجك' },
  presetSaved: { en: 'Saved blends', ar: 'المزائج المحفوظة' },
  presetEmpty: { en: 'Save a blend to recall it in one tap.', ar: 'احفظ مزيجا لتستدعيه بلمسة.' },
  presetRemove: { en: 'Remove', ar: 'إزالة' },
  save: { en: 'Save', ar: 'حفظ' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },

  // diagnostics
  wakeSound: { en: 'Wake-up sound (tap to hear it)', ar: 'صوت الصحيان (اضغط لتسمعه)' },
  meteorsTitle: { en: 'Shooting stars', ar: 'الشهب' },
  meteorsSub: {
    en: 'Meteors that cross the starry background now and then. Turn them off for a completely still sky.',
    ar: 'شهب تعبر خلفية النجوم من حين لآخر. أطفئها إن أردت سماء ساكنة تماما.',
  },
  hapticsTitle: { en: 'Vibration', ar: 'الاهتزاز' },
  hapticsSub: {
    en: 'A light buzz when you tap. Turn it off if the phone is next to you in bed.',
    ar: 'اهتزاز خفيف عند اللمس. أطفئه إن كان الهاتف بجانبك في السرير.',
  },
  textSizeLabel: { en: 'Text size', ar: 'حجم الخط' },
  textSizeSmall: { en: 'Small', ar: 'صغير' },
  textSizeDefault: { en: 'Default', ar: 'عادي' },
  textSizeLarge: { en: 'Large', ar: 'كبير' },
  textSizeLarger: { en: 'Larger', ar: 'أكبر' },
  clockFormatLabel: { en: 'Clock', ar: 'شكل الساعة' },
  diagnosticsTitle: { en: 'Diagnostics', ar: 'التشخيص' },
  diagnosticsSub: {
    en: 'Recent errors, stored only on this device. Share with support if asked.',
    ar: 'أخطاء حديثة، محفوظة على هذا الجهاز فقط. شاركها مع الدعم إن طلب منك.',
  },
  diagnosticsEmpty: { en: 'No errors recorded. All good.', ar: 'لا أخطاء مسجلة. كل شيء على ما يرام.' },
  diagnosticsClear: { en: 'Clear log', ar: 'مسح السجل' },
  diagnosticsCopy: { en: 'Copy', ar: 'نسخ' },
  copied: { en: 'Copied', ar: 'تم النسخ' },

  // rating prompt
  rateTitle: { en: 'Enjoying Namflix?', ar: 'هل يعجبك نامفلكس؟' },
  rateBody: {
    en: 'A quick rating helps other people who cannot sleep find it.',
    ar: 'تقييم سريع يساعد غيرك ممن يعانون الأرق على العثور عليه.',
  },
  rateNow: { en: 'Rate Namflix', ar: 'قيم نامفلكس' },
  rateLater: { en: 'Maybe later', ar: 'ربما لاحقا' },

  // onboarding quiz + personal plan
  quizStep: { en: 'Question', ar: 'السؤال' },
  quizOf: { en: 'of', ar: 'من' },
  quizPrivacy: {
    en: 'Your answers stay on this phone.',
    ar: 'إجاباتك تبقى على هذا الهاتف.',
  },
  planKicker: { en: 'Your plan is ready', ar: 'خطتك جاهزة' },
  planTitle: { en: 'Three tools to start with', ar: 'ثلاث أدوات تبدأ بها' },
  planSub: {
    en: 'Chosen from your answers. Try one tonight — you can change course any time.',
    ar: 'اخترناها بناء على إجاباتك. جرب واحدة الليلة، ويمكنك تغيير المسار متى شئت.',
  },
  planCta: { en: 'Continue', ar: 'متابعة' },
  planForYou: { en: 'Your plan', ar: 'خطتك' },
  healthTitleAndroid: { en: 'Save to Health Connect', ar: 'الحفظ في Health Connect' },
  healthSub: {
    en: 'Logged sleep and breathing/relaxation minutes. Namflix only writes — it never reads your health data.',
    ar: 'النوم الذي تسجله ودقائق التنفس والاسترخاء. نامفلكس يكتب فقط ولا يقرأ بياناتك الصحية أبدا.',
  },
  // Health Connect (Android only): named in Settings and at the two places
  // that produce Health data (diary save, end of a relaxation session).
  healthSectionAndroid: { en: 'Health Connect', ar: 'Health Connect' },
  healthAppAndroid: { en: 'Health Connect', ar: 'Health Connect' },
  healthNoteSleepOn: {
    en: 'Saved nights also go to {app} as Sleep.',
    ar: 'الليالي التي تحفظها تضاف أيضا إلى {app} كنوم.',
  },
  healthNoteMindfulOn: {
    en: 'This session goes to {app} as Mindful Minutes when you leave (1 minute or more).',
    ar: 'تضاف هذه الجلسة إلى {app} كدقائق يقظة ذهنية عند الخروج (دقيقة أو أكثر).',
  },
  healthNoteOff: {
    en: 'Optional: save this to {app}. Turn it on in Settings.',
    ar: 'اختياري: احفظ هذا في {app}. شغله من الإعدادات.',
  },
  healthDeniedTitle: { en: 'Access not granted', ar: 'لم يمنح الإذن' },
  healthDeniedBody: {
    en: 'You can allow Namflix later in the Health Connect settings.',
    ar: 'يمكنك السماح لنامفلكس لاحقا من إعدادات Health Connect.',
  },
  lockScreenAlbum: { en: 'Sleep sounds', ar: 'أصوات النوم' },
  methodOfTheDay: { en: 'Method of the day', ar: 'أسلوب اليوم' },
  programHomeKicker: { en: '14-night program', ar: 'برنامج 14 ليلة' },
  programHomeStart: { en: 'Start the 14-night program', ar: 'ابدأ برنامج 14 ليلة' },
  programHomeStartSub: {
    en: 'One small step a night, drawn from CBT-I — the first-line treatment for insomnia.',
    ar: 'خطوة صغيرة كل ليلة، مستمدة من العلاج المعرفي السلوكي للأرق، وهو العلاج الأول له.',
  },
  programNight: { en: 'Night', ar: 'الليلة' },
  programAllDone: { en: 'All 14 nights done', ar: 'أتممت الليالي الأربع عشرة' },
  programAllDoneSub: { en: 'Keep your fixed wake time and the tools that worked for you.', ar: 'حافظ على موعد استيقاظك الثابت وعلى الأدوات التي نفعتك.' },
  programNoGuilt: { en: 'Missed a night? No problem — you pick up where you left off.', ar: 'فاتتك ليلة؟ لا بأس، تكمل من حيث توقفت.' },
  streakNight: { en: 'night in a row', ar: 'ليلة متتالية' },
  streakNights: { en: 'nights in a row', ar: 'ليال متتالية' },
  celebrateWeekTitle: { en: 'One week done', ar: 'أتممت أسبوعا' },
  instagramLink: { en: 'Instagram', ar: 'إنستجرام' },
  checkTitle: { en: 'How is your sleep?', ar: 'كيف حال نومك؟' },
  checkIntro: { en: 'Five quick questions about the past 7 days. Take it again after the program to see the difference.', ar: 'خمسة أسئلة سريعة عن الأيام السبعة الماضية. أعده بعد البرنامج لترى الفرق.' },
  checkQ1: { en: 'In the past 7 nights, how often did it take you more than 30 minutes to fall asleep?', ar: 'في الليالي السبع الماضية، كم مرة احتجت أكثر من 30 دقيقة لتغفو؟' },
  checkQ2: { en: 'How often were you awake for more than 30 minutes in the middle of the night?', ar: 'كم مرة بقيت مستيقظا أكثر من 30 دقيقة في منتصف الليل؟' },
  checkQ3: { en: 'How often did you wake earlier than you wanted and couldn’t get back to sleep?', ar: 'كم مرة استيقظت أبكر مما تريد ولم تستطع العودة إلى النوم؟' },
  checkQ4: { en: 'On how many days did poor sleep affect your mood, energy or focus?', ar: 'في كم يوما أثر سوء النوم على مزاجك أو طاقتك أو تركيزك؟' },
  checkQ5: { en: 'How often did you worry about sleep before going to bed?', ar: 'كم مرة قلقت بشأن النوم قبل أن تذهب إلى السرير؟' },
  checkA0: { en: 'Not at all', ar: 'ولا مرة' },
  checkA1: { en: '1–2 times', ar: '1–2 مرة' },
  checkA2: { en: '3–4 times', ar: '3–4 مرات' },
  checkA3: { en: '5–6 times', ar: '5–6 مرات' },
  checkA4: { en: 'Every day', ar: 'كل يوم' },
  checkBackStep: { en: '‹ Previous question', ar: 'السؤال السابق' },
  checkResultKicker: { en: 'YOUR SCORE', ar: 'نتيجتك' },
  checkBandLight: { en: 'Sleep is mostly on your side right now. The tools are here for the rough nights.', ar: 'نومك في صفك غالبا الآن. الأدوات هنا لليالي الصعبة.' },
  checkBandModerate: { en: 'Sleep is getting in your way on several nights. The 14-night program is built for exactly this.', ar: 'النوم يعيقك في عدة ليال. برنامج الليالي الأربع عشرة مصمم لهذا تحديدا.' },
  checkBandHeavy: { en: 'Sleep is hard most nights. Start the program — and if this has lasted months, talk to a doctor too.', ar: 'النوم صعب في معظم الليالي. ابدأ البرنامج، وإن استمر هذا شهورا فتحدث إلى طبيب أيضا.' },
  checkBetter: { en: '{n} points lower than your first check — that’s real progress.', ar: 'أقل بـ{n} نقاط من أول اختبار لك، وهذا تقدم حقيقي.' },
  checkSame: { en: 'The same as your first check.', ar: 'مثل أول اختبار لك.' },
  checkWorse: { en: '{n} points higher than your first check. Hard stretches happen; keep going.', ar: 'أعلى بـ{n} نقاط من أول اختبار. الفترات الصعبة واردة، استمر.' },
  checkLast: { en: 'Last time you scored {n} / {m}.', ar: 'نتيجتك السابقة {n} من {m}.' },
  checkToProgram: { en: 'Go to the program', ar: 'إلى البرنامج' },
  checkDisclaimer: { en: 'A personal check made by Namflix, not a medical test or diagnosis. Your answers stay on this device.', ar: 'اختبار شخصي من نامفلكس، وليس فحصا طبيا ولا تشخيصا. إجاباتك تبقى على هذا الجهاز.' },
  checkHomeTitle: { en: 'How is your sleep? One minute.', ar: 'كيف حال نومك؟ دقيقة واحدة.' },
  checkHomeSub: { en: 'Get a score now, retake it after the program and see the difference.', ar: 'احصل على نتيجتك الآن، وأعد الاختبار بعد البرنامج لترى الفرق.' },
  checkRetake: { en: 'Retake the sleep check and compare', ar: 'أعد اختبار النوم وقارن' },
  wakeTitle: { en: 'Gentle wake-up', ar: 'استيقاظ لطيف' },
  wakeSub: { en: 'A soft sound that rises slowly, instead of a jolt.', ar: 'صوت هادئ يعلو ببطء بدل الإيقاظ المفاجئ.' },
  wakeAt: { en: 'Wake me at', ar: 'أيقظني الساعة' },
  wakeRamp: { en: 'Fade in over', ar: 'يعلو الصوت تدريجيا خلال' },
  wakeHint: {
    en: 'For the slow fade-in, leave a Namflix sound playing when you sleep (the sleep timer keeps it near-silent). Otherwise you get a soft chime notification at this time. Keep your phone’s volume up and Do Not Disturb set to allow Namflix. It isn’t a replacement for a critical alarm.',
    ar: 'ليعلو الصوت تدريجيا، اترك صوتا من نامفلكس يعمل أثناء نومك (يبقيه مؤقت النوم شبه صامت). وإلا فسيصلك إشعار بنغمة هادئة في هذا الوقت. اترك صوت الهاتف مرتفعا واسمح لنامفلكس في وضع «عدم الإزعاج». ولا يغني هذا عن منبه لموعد مهم.',
  },
  wakeNeedsNotifications: { en: 'Allow notifications for Namflix in Settings so the wake-up can sound.', ar: 'اسمح بإشعارات نامفلكس من الإعدادات كي يعمل الاستيقاظ.' },
  wakeGoodMorning: { en: 'Good morning', ar: 'صباح الخير' },
  wakeBody: { en: 'Take a slow breath. Open the curtains — morning light helps set tonight’s sleep.', ar: 'خذ نفسا بطيئا. افتح الستائر، فضوء الصباح يساعد في ضبط نوم الليلة.' },
  wakeStop: { en: 'I’m awake', ar: 'استيقظت' },
  wakeLogNight: { en: 'Log last night', ar: 'سجل ليلتك' },
  scienceKicker: { en: 'WHY THIS WORKS', ar: 'لماذا ينجح' },
  scienceTitle: { en: 'The science behind the program', ar: 'العلم وراء البرنامج' },
  scienceRefs: { en: 'Sources', ar: 'المصادر' },
  scienceLink: { en: 'The science behind it', ar: 'العلم وراء البرنامج' },
  shareDoneCta: { en: 'Share your 14 nights', ar: 'شارك لياليك الأربع عشرة' },
  shareCta: { en: 'Share', ar: 'شارك' },
  shareTitle: { en: 'Share your nights', ar: 'شارك لياليك' },
  shareSevenBig: { en: '7', ar: '7' },
  shareFourteenBig: { en: '14', ar: '14' },
  shareWeekText: { en: 'One week into my 14-night sleep program', ar: 'أنهيت أسبوعا من برنامج النوم ذي الأربع عشرة ليلة' },
  shareDoneText: { en: 'I finished 14 nights of the sleep program', ar: 'أنهيت 14 ليلة من برنامج النوم' },
  celebrateWeekBody: {
    en: 'Seven nights of small steps. The habits you are building now are the ones that last.',
    ar: 'سبع ليال من الخطوات الصغيرة. العادات التي تبنيها الآن هي التي تدوم.',
  },
  celebrateDoneTitle: { en: 'You finished the program', ar: 'أتممت البرنامج' },
  celebrateDoneBody: {
    en: 'Fourteen nights. Keep your wake time steady and lean on what worked — that is your plan now.',
    ar: 'أربع عشرة ليلة. حافظ على ثبات موعد استيقاظك واعتمد على ما نفعك، فتلك خطتك الآن.',
  },
  celebrateClose: { en: 'Thank you', ar: 'شكرا' },
  quizSkipQuestion: { en: 'Skip this question', ar: 'تخط هذا السؤال' },
  planStartWith: { en: 'Start with', ar: 'ابدأ بـ' },
  planGoHome: { en: 'Go to the home screen', ar: 'انتقل إلى الشاشة الرئيسية' },
  planSeePremium: { en: 'See what Premium adds', ar: 'اطلع على ما يضيفه الاشتراك' },
  analyticsTitle: { en: 'Share anonymous usage', ar: 'مشاركة استخدام مجهول الهوية' },
  analyticsSub: {
    en: 'Counts like "finished night 3", with no name, email, diary or health data. Helps us improve Namflix.',
    ar: 'أعداد مثل «أنهى الليلة 3» بلا اسم ولا بريد ولا مذكرات ولا بيانات صحية. تساعدنا على تحسين نامفلكس.',
  },
  planSleepCheck: { en: 'First, a one-minute sleep check: see the change later', ar: 'أولا اختبار نوم في دقيقة، لترى الفرق لاحقا' },

  // paywall — trial timeline + evidence line
  timelineTitle: { en: 'How your free trial works', ar: 'كيف تعمل تجربتك المجانية' },
  timelineToday: { en: 'Today', ar: 'اليوم' },
  timelineTodayBody: { en: 'Full access to every method, sound and story.', ar: 'وصول كامل إلى كل الأساليب والأصوات والقصص.' },
  timelineRemind: { en: '2 days before', ar: 'قبل يومين' },
  timelineRemindBody: { en: 'We send you a reminder that your trial is ending.', ar: 'نرسل إليك تذكيرا باقتراب نهاية التجربة.' },
  timelineEnd: { en: 'Trial ends', ar: 'نهاية التجربة' },
  timelineEndBody: {
    en: 'Your plan starts. Cancel any time before, in Settings, and pay nothing.',
    ar: 'يبدأ اشتراكك. ألغه في أي وقت قبلها من الإعدادات ولن تدفع شيئا.',
  },
  evidenceLine: {
    en: 'Built on CBT-I — the treatment sleep medicine guidelines recommend first for insomnia.',
    ar: 'مبني على العلاج المعرفي السلوكي للأرق، وهو العلاج الذي توصي به إرشادات طب النوم أولا.',
  },

  // home — tip of the night + bedtime layout
  tipOfNight: { en: 'Tip of the night', ar: 'نصيحة الليلة' },
  nightGreeting: { en: 'It’s late. Let’s keep it simple.', ar: 'الوقت متأخر، فلنبق الأمر بسيطا.' },
  nightMore: { en: 'Show everything', ar: 'عرض كل شيء' },

  // stories (read-along, MSA)
  storiesTitle: { en: 'Stories to read', ar: 'قصص للقراءة' },
  storiesSub: {
    en: 'Slow, uneventful stories in calm language. Nothing happens — that is the point.',
    ar: 'قصص بطيئة بلا أحداث، بلغة هادئة. لا شيء يحدث فيها، وهذا هو المقصود.',
  },
  storyMinutes: { en: 'min read', ar: 'دقائق قراءة' },
  storyTextSize: { en: 'Text size', ar: 'حجم الخط' },
  toolStoriesTitle: { en: 'Stories to read', ar: 'قصص للقراءة' },
  toolStoriesSub: { en: 'Slow, uneventful stories for the last minutes', ar: 'قصص هادئة بلا أحداث للدقائق الأخيرة' },

  // breathe — pacing modes
  breathePaceResonant: { en: 'Resonant · 6/min', ar: 'رنيني · 6/دقيقة' },
  breathePace478: { en: '4·7·8', ar: '4·7·8' },
  breatheResonantNote: {
    en: 'Even 5.5-second breaths, in and out — the pace that lifts heart-rate variability most.',
    ar: 'أنفاس متساوية من خمس ونصف ثانية، شهيقا وزفيرا — الإيقاع الذي يرفع تغير معدل ضربات القلب أكثر من غيره.',
  },

  // sleep diary (CBT-I core — sleep efficiency)
  toolDiaryTitle: { en: 'Sleep diary', ar: 'مذكرة النوم' },
  toolDiarySub: { en: 'Log last night and track your sleep efficiency', ar: 'سجل ليلتك الماضية وتابع كفاءة نومك' },
  diaryTitle: { en: 'Last night', ar: 'الليلة الماضية' },
  diarySub: {
    en: 'A few taps. Sleep efficiency is the heart of CBT-I — it tells your window when to widen.',
    ar: 'لمسات قليلة. كفاءة النوم هي محور العلاج المعرفي السلوكي للأرق — وهي التي تخبر نافذتك متى تتسع.',
  },
  diaryQBed: { en: 'When did you get into bed?', ar: 'متى دخلت الفراش؟' },
  diaryQWake: { en: 'When did you get up for good?', ar: 'متى نهضت نهائيا؟' },
  diaryQLatency: { en: 'How long to fall asleep?', ar: 'كم استغرقت حتى نمت؟' },
  diaryQAwake: { en: 'Time awake during the night?', ar: 'كم بقيت مستيقظا أثناء الليل؟' },
  diaryMinUnit: { en: 'min', ar: 'دقيقة' },
  diaryLog: { en: 'Save last night', ar: 'احفظ الليلة الماضية' },
  diarySaved: { en: 'Saved. Sleep well tonight.', ar: 'تم الحفظ. نم جيدا الليلة.' },
  diaryResultLabel: { en: 'Sleep efficiency', ar: 'كفاءة النوم' },
  diaryTST: { en: 'Asleep', ar: 'نوم فعلي' },
  diaryTIB: { en: 'In bed', ar: 'في الفراش' },
  diaryAvgLabel: { en: '7-night average', ar: 'متوسط 7 ليال' },
  diaryNoData: { en: 'Log a night or two and your average appears here.', ar: 'سجل ليلة أو ليلتين ليظهر متوسطك هنا.' },
  diaryGuideHigh: {
    en: 'Above 85% — your sleep is well consolidated. You can widen your window by 15 minutes.',
    ar: 'فوق 85% — نومك متماسك جيدا. يمكنك توسيع نافذتك خمس عشرة دقيقة.',
  },
  diaryGuideMid: {
    en: '83–85% — hold your current window steady for another week.',
    ar: '83–85% — حافظ على نافذتك الحالية ثابتة أسبوعا آخر.',
  },
  diaryGuideLow: {
    en: 'Below 83% — keep your window tight so sleep pressure can build.',
    ar: 'دون 83% — أبق نافذتك ضيقة حتى يتراكم ضغط النوم.',
  },
  diaryOpenWindow: { en: 'Adjust your sleep window', ar: 'عدل نافذة نومك' },
  diaryEvidence: {
    en: 'Sleep efficiency = time asleep ÷ time in bed. The core measure behind sleep-restriction therapy.',
    ar: 'كفاءة النوم = النوم الفعلي ÷ الوقت في الفراش. وهي المقياس الجوهري في علاج تقييد النوم.',
  },

  // caffeine cutoff
  toolCaffeineTitle: { en: 'Caffeine cutoff', ar: 'موعد وقف الكافيين' },
  toolCaffeineSub: { en: 'The last hour to drink coffee tonight', ar: 'آخر ساعة لاحتساء القهوة الليلة' },
  caffeineTitle: { en: 'Caffeine cutoff', ar: 'موعد وقف الكافيين' },
  caffeineSub: {
    en: 'Caffeine has a long tail. Set your bedtime and we’ll find the last safe cup.',
    ar: 'للكافيين أثر طويل. حدد موعد نومك ونجد لك آخر فنجان آمن.',
  },
  caffeineQBed: { en: 'When do you want to be asleep?', ar: 'متى تريد أن تكون نائما؟' },
  caffeineResultLabel: { en: 'Last caffeine by', ar: 'آخر كافيين قبل' },
  caffeineWhy: {
    en: 'Caffeine’s half-life is about 5 hours, so even a cup eight hours before bed leaves about a third of it in your blood at lights-out.',
    ar: 'عمر النصف للكافيين نحو خمس ساعات، فحتى الفنجان قبل النوم بثماني ساعات يترك نحو ثلثه في دمك عند إطفاء الضوء.',
  },
  caffeineEvidence: {
    en: 'Caffeine taken even 6 hours before bed measurably cuts total sleep. We use an 8-hour margin to be safe.',
    ar: 'الكافيين حتى قبل النوم بست ساعات يقلل مجموع النوم بوضوح. نعتمد هامش ثماني ساعات للأمان.',
  },

  // wind-down checklist (stimulus control + sleep hygiene)
  toolWinddownTitle: { en: 'Wind-down', ar: 'التهدئة قبل النوم' },
  toolWinddownSub: { en: 'A short, science-based pre-sleep routine', ar: 'روتين قصير قبل النوم مبني على العلم' },
  winddownTitle: { en: 'Wind-down', ar: 'التهدئة قبل النوم' },
  winddownSub: {
    en: 'Six steps, each one studied. Tap as you go — the list starts fresh each evening.',
    ar: 'ست خطوات، كل منها مدروسة. المس كلا منها وأنت تمضي — تبدأ القائمة من جديد كل مساء.',
  },
  winddown1: { en: 'Dim the lights an hour before bed', ar: 'خفف الإضاءة قبل النوم بساعة' },
  winddown1Why: { en: 'Bright light at night suppresses melatonin and pushes your clock later.', ar: 'الضوء الساطع ليلا يثبط الميلاتونين ويؤخر ساعتك البيولوجية.' },
  winddown2: { en: 'Cool the room to around 18°C', ar: 'برد الغرفة إلى نحو 18 درجة' },
  winddown2Why: { en: 'Your core temperature must fall to start sleep; a cool room helps it drop.', ar: 'يجب أن تنخفض حرارة جسمك الأساسية ليبدأ النوم؛ والغرفة الباردة تعين على ذلك.' },
  winddown3: { en: 'Put screens away 30 minutes before', ar: 'أبعد الشاشات قبل النوم بنصف ساعة' },
  winddown3Why: { en: 'Blue light and alerting content both delay the onset of sleep.', ar: 'الضوء الأزرق والمحتوى المنبه كلاهما يؤخر بدء النوم.' },
  winddown4: { en: 'Don’t watch the clock', ar: 'لا تراقب الساعة' },
  winddown4Why: { en: 'Checking the time raises arousal and feeds sleep anxiety.', ar: 'النظر إلى الوقت يرفع التيقظ ويغذي قلق النوم.' },
  winddown5: { en: 'Lie down only when sleepy', ar: 'لا تستلق إلا حين تنعس' },
  winddown5Why: { en: 'It keeps the bed a cue for sleep, not for lying awake.', ar: 'يبقي الفراش إشارة للنوم لا للاستلقاء مستيقظا.' },
  winddown6: { en: 'Awake over 20 minutes? Get up until drowsy', ar: 'مستيقظ أكثر من 20 دقيقة؟ انهض حتى تنعس' },
  winddown6Why: { en: 'Stimulus control: leaving the bed breaks the link between bed and wakefulness.', ar: 'ضبط المثير: مغادرة الفراش تكسر الارتباط بين الفراش واليقظة.' },
  winddownDone: { en: 'All set — lights down, mind down.', ar: 'كل شيء جاهز — خفت الضوء وهدأ الذهن.' },
  winddownReset: { en: 'The list starts fresh each evening.', ar: 'تبدأ القائمة من جديد كل مساء.' },

  // tools — new habits group
  toolsGroupHabits: { en: 'Nightly habits', ar: 'عادات الليل' },
  // ── Sleep-belief check ──────────────────────────────────────────────────
  toolBeliefsTitle: { en: 'Sleep Beliefs', ar: 'معتقدات النوم' },
  toolBeliefsSub: {
    en: 'Rethink the ideas that keep sleep anxious',
    ar: 'راجع الأفكار التي تبقي نومك قلقا',
  },
  beliefsTitle: { en: 'What do you believe about sleep?', ar: 'بم تؤمن عن النوم؟' },
  beliefsSub: {
    en: 'Rate how true each statement feels to you. Wherever you agree strongly, a reframe grounded in sleep science opens beneath it.',
    ar: 'قيم مدى صدق كل عبارة عندك. وحيثما وافقت بقوة، ينفتح تحتها رد قائم على علم النوم.',
  },
  beliefAgree0: { en: 'Not at all', ar: 'إطلاقا' },
  beliefAgree1: { en: 'A little', ar: 'قليلا' },
  beliefAgree2: { en: 'Somewhat', ar: 'إلى حد ما' },
  beliefAgree3: { en: 'Mostly', ar: 'غالبا' },
  beliefAgree4: { en: 'Completely', ar: 'تماما' },
  beliefsProgress: { en: '{done} of {total} rated', ar: 'قيمت {done} من {total}' },
  beliefReframeLabel: { en: 'A more accurate view', ar: 'نظرة أدق' },
  beliefsSummaryNone: {
    en: 'None of these beliefs has a strong hold on you — a solid footing for sleep.',
    ar: 'لا يتملكك أي من هذه المعتقدات بقوة، وهذا أساس متين للنوم.',
  },
  beliefsSummarySome: {
    en: '{n} of these beliefs hold you strongly. Reread their reframes on hard nights — loosening them lowers the arousal that keeps you awake.',
    ar: 'يتملكك {n} من هذه المعتقدات بقوة. أعد قراءة الردود عليها في الليالي الصعبة، فتخفيف قبضتها يخفض الاستثارة التي تبقيك مستيقظا.',
  },
  beliefsEvidence: {
    en: 'Questioning unhelpful sleep beliefs is the cognitive half of CBT-I. In a study of 1,384 people, those with insomnia held these beliefs more strongly than good sleepers (Carney et al., 2010). These statements are written for Namflix; this is a self-check, not a diagnosis.',
    ar: 'مراجعة المعتقدات غير المفيدة عن النوم هي النصف المعرفي من العلاج المعرفي السلوكي للأرق. ففي دراسة شملت 1384 شخصا كان المصابون بالأرق أشد تمسكا بهذه المعتقدات من جيدي النوم (كارني وزملاؤه، 2010). صيغت هذه العبارات لنامفلكس، وهي فحص ذاتي لا تشخيص.',
  },

  // ── Warm-bath timer ─────────────────────────────────────────────────────
  toolBathTitle: { en: 'Warm-Bath Timer', ar: 'موعد الحمام الدافئ' },
  toolBathSub: { en: 'The right window to warm up, then cool into sleep', ar: 'النافذة الصحيحة لتدفأ ثم تبرد نحو النوم' },
  bathTitle: { en: 'Warm-bath timer', ar: 'موعد الحمام الدافئ' },
  bathSub: {
    en: 'A warm shower or bath at the right hour helps your body drop its core temperature — the same signal it uses to start sleep.',
    ar: 'حمام أو دش دافئ في الساعة المناسبة يساعد جسدك على خفض حرارته الداخلية، وهي الإشارة نفسها التي يبدأ بها النوم.',
  },
  bathResultLabel: { en: 'Step in between', ar: 'ادخل الحمام بين' },
  bathTempLabel: { en: 'water temperature', ar: 'حرارة الماء' },
  bathTempValue: { en: '{min}–{max} °C', ar: '{min} إلى {max}°' },
  bathDurationValue: { en: '{n} min', ar: '{n} دقائق' },
  bathDurationLabel: { en: 'at least', ar: 'على الأقل' },
  bathWhy: {
    en: 'Warm water draws blood to your hands and feet. Afterwards they shed heat, your core cools, and sleep comes more easily. Too close to bed and you are still warm — that is why the window ends an hour before.',
    ar: 'يجذب الماء الدافئ الدم إلى يديك وقدميك، فتطرحان الحرارة بعد ذلك وتبرد حرارتك الداخلية ويأتي النوم أسهل. أما قرب موعد النوم فتبقى دافئا، ولهذا تنتهي النافذة قبله بساعة.',
  },
  bathEvidence: {
    en: 'A meta-analysis of 17 studies (Haghayegh et al., 2019, Sleep Medicine Reviews) found water at 40–42.5 °C, 1–2 hours before bed, for as little as 10 minutes, shortened the time to fall asleep and improved sleep quality.',
    ar: 'وجد تحليل بعدي لسبع عشرة دراسة (هاجاييج وزملاؤه، 2019) أن الماء بحرارة 40 إلى 42.5 درجة، قبل النوم بساعة إلى ساعتين، ولعشر دقائق فقط، قصر زمن الدخول في النوم وحسن جودته.',
  },

  // ── Social jetlag (diary) ───────────────────────────────────────────────
  diaryQWakeups: { en: 'How many times did you wake up?', ar: 'كم مرة استيقظت أثناء الليل؟' },
  diaryQFeel: { en: 'How do you feel this morning?', ar: 'كيف تشعر هذا الصباح؟' },
  feelRested: { en: 'Rested', ar: 'مرتاح' },
  feelOk: { en: 'OK', ar: 'لا بأس' },
  feelTired: { en: 'Tired', ar: 'متعب' },
  feelDrained: { en: 'Drained', ar: 'منهك' },
  weekKicker: { en: 'YOUR WEEK', ar: 'أسبوعك' },
  weekNoticeTitle: { en: 'Your sleep this week', ar: 'نومك هذا الأسبوع' },
  weekGood: { en: 'good nights this week, out of {t} you told us about', ar: 'ليال جيدة هذا الأسبوع، من أصل {t} سجلتها' },
  weekBetter: { en: 'Up from {p} last week — it’s working.', ar: 'أكثر من {p} في الأسبوع الماضي، الأمر يجدي.' },
  weekSame: { en: 'Same as last week ({p}). Steady counts.', ar: 'مثل الأسبوع الماضي ({p}). الثبات تقدم أيضا.' },
  weekLower: { en: 'Last week had {p}. Rough weeks happen — keep going.', ar: 'الأسبوع الماضي كان {p}. الأسابيع الصعبة واردة، استمر.' },
  diaryWeekTitle: { en: 'Your last 7 nights', ar: 'لياليك السبع الأخيرة' },
  diaryWeekEmpty: { en: 'Log a few mornings and your week appears here.', ar: 'سجل بضعة صباحات وسيظهر أسبوعك هنا.' },
  diaryQDay: { en: 'Was this morning a work day or a day off?', ar: 'هل كان صباح اليوم يوم عمل أم يوم عطلة؟' },
  diaryDayWork: { en: 'Work / study', ar: 'عمل أو دراسة' },
  diaryDayFree: { en: 'Day off', ar: 'عطلة' },
  jetlagLabel: { en: 'Social jetlag', ar: 'فارق التوقيت الاجتماعي' },
  jetlagNoData: {
    en: 'Log at least two work days and two days off to see how far your body clock shifts between them.',
    ar: 'سجل يومي عمل ويومي عطلة على الأقل لترى كم تنزاح ساعتك البيولوجية بينها.',
  },
  jetlagHigh: {
    en: 'Your sleep shifts by more than an hour on days off — like flying across time zones every weekend. Keep your wake time within an hour on days off.',
    ar: 'ينزاح نومك أكثر من ساعة في أيام العطلة، كأنك تسافر عبر المناطق الزمنية كل أسبوع. أبق موعد استيقاظك في العطلة ضمن ساعة من موعده المعتاد.',
  },
  jetlagLow: {
    en: 'Your rhythm stays steady between work days and days off — keep it that way.',
    ar: 'إيقاعك ثابت بين أيام العمل وأيام العطلة، فحافظ عليه.',
  },
  jetlagEvidence: {
    en: 'Social jetlag is the gap between your mid-sleep on days off and on work days. Larger gaps are linked to poorer sleep and wellbeing (Wittmann, Roenneberg et al., 2006). Simplified from the Munich ChronoType Questionnaire.',
    ar: 'فارق التوقيت الاجتماعي هو الفرق بين منتصف نومك في أيام العطلة وفي أيام العمل، وترتبط الفروق الكبيرة بنوم أسوأ وراحة نفسية أقل (ويتمان وروينبرج وزملاؤهما، 2006). وهو هنا مبسط عن استبيان ميونخ للنمط الزمني.',
  },

  // ── Silent repetition (articulatory suppression) ────────────────────────
  toolSuppressTitle: { en: 'Silent Repetition', ar: 'التكرار الصامت' },
  toolSuppressSub: { en: 'Fill the inner voice so thoughts cannot run', ar: 'اشغل الصوت الداخلي فلا تجري الأفكار' },
  suppressTitle: { en: 'Silent repetition', ar: 'التكرار الصامت' },
  suppressBadge: { en: 'Experimental', ar: 'تجريبي' },
  suppressLead: {
    en: 'Each time the word glows, say it once in your head — no meaning, no effort, just the word. Keep going until you drift.',
    ar: 'كلما توهجت الكلمة قلها مرة في ذهنك، بلا معنى ولا جهد، مجرد الكلمة. واصل حتى تغفو.',
  },
  suppressStart: { en: 'Begin', ar: 'ابدأ' },
  suppressStop: { en: 'Stop', ar: 'إيقاف' },
  suppressHint: { en: 'repeat silently · tap to stop', ar: 'كررها بصمت · المس للإيقاف' },
  suppressScience: {
    en: 'Racing thoughts are mostly made of words, and they use the "inner voice" of working memory. Repeating a meaningless word occupies that voice, so wordy worries have less room to run.',
    ar: 'الأفكار المتسارعة مصنوعة في أغلبها من كلمات، وتستعمل «الصوت الداخلي» في الذاكرة العاملة. وتكرار كلمة بلا معنى يشغل هذا الصوت، فلا يبقى للهموم الكلامية مجال واسع لتجري.',
  },
  suppressBasis: {
    en: 'Articulatory suppression — Levey et al., 1991, Behaviour Research and Therapy, based on Baddeley’s working-memory model. Evidence is early (a small case series), so treat it as an experiment.',
    ar: 'الكبت النطقي — ليفي وزملاؤه، 1991، مستندا إلى نموذج الذاكرة العاملة لبادلي. والدليل عليه أولي (سلسلة حالات صغيرة)، فتعامل معه بوصفه تجربة.',
  },

  // "Right now" card on the home screen — one step that fits the time of day.
  nowMorning: { en: 'This morning', ar: 'هذا الصباح' },
  nowDiaryTitle: { en: 'Log last night', ar: 'سجل ليلتك الماضية' },
  nowDiarySub: {
    en: 'One minute while it is fresh. Your diary shows your sleep efficiency and your social jetlag.',
    ar: 'دقيقة واحدة ما دامت حاضرة في ذهنك. يظهر لك السجل كفاءة نومك وفارق توقيتك الاجتماعي.',
  },
  nowAfternoon: { en: 'This afternoon', ar: 'بعد الظهر' },
  nowCaffeineTitle: { en: 'Your last coffee of the day', ar: 'آخر قهوة في يومك' },
  nowCaffeineSub: {
    en: 'Find the latest time caffeine can still clear before your bedtime.',
    ar: 'اعرف آخر موعد يمكن فيه أن يزول الكافيين من جسمك قبل موعد نومك.',
  },
  nowEvening: { en: 'This evening', ar: 'هذا المساء' },
  nowWinddownTitle: { en: 'Start winding down', ar: 'ابدأ التهدئة' },
  nowWinddownSub: {
    en: 'A short routine, the same each night, becomes a cue your body learns to follow.',
    ar: 'روتين قصير بالخطوات نفسها كل ليلة يصبح إشارة يتعلم جسدك اتباعها.',
  },
  loadingLabel: { en: 'Loading', ar: 'جار التحميل' },

  // language (Home pill + Settings)
  languageLabel: { en: 'Language', ar: 'اللغة' },
  arabicStyleLabel: { en: 'Arabic style', ar: 'أسلوب العربية' },

  // sleep mode — a Shortcut turns on Focus (iOS won't let apps do it)
  sleepModeButton: { en: 'Turn on sleep mode', ar: 'فعّل وضع النوم' },
  sleepModeButtonSub: {
    en: 'Silences notifications with Focus, then dims the screen.',
    ar: 'يسكت الإشعارات عبر التركيز، ثم يخفض الشاشة.',
  },
  sleepSetupTitle: { en: 'Set up sleep mode once', ar: 'جهّز وضع النوم مرة واحدة' },
  sleepSetupIntro: {
    en: "iPhone doesn't let apps turn on Focus by themselves, so a small shortcut does it for you. It takes a minute, once.",
    ar: 'لا يسمح iPhone للتطبيقات بتشغيل التركيز بنفسها، لذلك يقوم اختصار صغير بذلك عنك. يستغرق الإعداد دقيقة، مرة واحدة.',
  },
  sleepStep1: {
    en: 'Tap “Add the shortcut” below. It opens in the Shortcuts app.',
    ar: 'اضغط «أضف الاختصار» في الأسفل، وسيفتح في تطبيق «الاختصارات».',
  },
  sleepStep2: {
    en: 'Tap “Add Shortcut” there. Keep its name, Namflix Sleep, as it is.',
    ar: 'اضغط «إضافة اختصار» هناك، واترك اسمه Namflix Sleep كما هو.',
  },
  sleepStep3: {
    en: 'Come back here and tap “Done, turn it on”. From then on, one tap is enough.',
    ar: 'ارجع هنا واضغط «تم، فعّله الآن». بعدها تكفي ضغطة واحدة كل ليلة.',
  },
  sleepAddShortcut: { en: 'Add the shortcut', ar: 'أضف الاختصار' },
  sleepOpenShortcuts: { en: 'Open Shortcuts', ar: 'افتح الاختصارات' },
  sleepSetupDone: { en: 'Done, turn it on', ar: 'تم، فعّله الآن' },
  sleepSkip: { en: 'Skip', ar: 'تخطي' },
  sleepMissingTitle: { en: "The shortcut isn't ready yet", ar: 'الاختصار غير جاهز بعد' },
  sleepMissingBody: {
    en: 'No problem. You can turn on Focus yourself in a second:',
    ar: 'لا بأس. يمكنك تشغيل التركيز بنفسك في ثانية:',
  },
  sleepFallback1: {
    en: 'Swipe down from the top-right corner to open Control Center.',
    ar: 'اسحب لأسفل من الزاوية العليا اليمنى لفتح مركز التحكم.',
  },
  sleepFallback2: {
    en: 'Tap Focus, then Sleep or Do Not Disturb.',
    ar: 'اضغط «التركيز»، ثم «النوم» أو «عدم الإزعاج».',
  },
  sleepSetupAgain: { en: 'Set up the shortcut', ar: 'إعداد الاختصار' },
  sleepContinueDim: { en: 'Continue to the calm screen', ar: 'تابع إلى الشاشة الهادئة' },
  sleepModeOn: { en: 'Sleep mode is on. Good night.', ar: 'وضع النوم مفعل. طابت ليلتك.' },
} as const;

export type StringKey = keyof typeof STRINGS;

export function translate(key: StringKey, lang: Lang, style: ArabicStyle = 'fusha'): string {
  if (lang === 'ar' && style === 'eg') {
    const eg = EG_STRINGS[key];
    if (eg) return eg;
  }
  return STRINGS[key][lang];
}

/**
 * Numbers are written with Western digits (0-9) in both languages — an owner
 * decision (Dec 2026). Kept as a function so every call site stays one place
 * to change if that ever flips back.
 */
export function arabicDigits(n: number): string {
  return String(n);
}

