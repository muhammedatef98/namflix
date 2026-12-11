/**
 * "14 Nights" — a self-guided miniature of CBT-I (cognitive behavioural
 * therapy for insomnia), the first-line treatment recommended by the American
 * College of Physicians (2016). One small, concrete assignment per night,
 * ordered the way clinician-delivered CBT-I typically unfolds: measure →
 * anchor the rhythm → stimulus control → arousal work → cognitive work →
 * consolidation. Honest framing throughout: this is education, not therapy,
 * and persistent insomnia deserves clinician-guided care.
 *
 * Progress is stored locally: { startedAt: ISO date, done: number[] }.
 * One night unlocks per calendar day — the pacing IS the treatment.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Localized } from '@/lib/i18n';

const PROGRAM_KEY = 'namflix.program';

export interface ProgramNight {
  /** 1-based night number. */
  n: number;
  title: Localized;
  /** Tonight's single concrete assignment. */
  action: Localized;
  /** Why — the honest evidence line. */
  why: Localized;
  /** Optional in-app tool that supports tonight's step. */
  route?: string;
}

const L = (en: string, ar: string, eg?: string): Localized => ({ en, ar, eg });

export const PROGRAM: ProgramNight[] = [
  {
    n: 1,
    title: L('Just watch', 'راقب فقط', 'راقب بس'),
    action: L(
      'Change nothing tonight. Note roughly when you got into bed, how long falling asleep felt, and when you woke. No precision needed — impressions are enough.',
      'لا تغير شيئا الليلة. لاحظ تقريبا متى دخلت السرير، وكم بدا لك زمن الدخول في النوم، ومتى استيقظت. لا حاجة للدقة — الانطباعات تكفي.',
      'ما تغيرش حاجة الليلة. لاحظ تقريبا دخلت السرير إمتى، وحسيت إنك أخدت قد إيه لحد ما نمت، وصحيت إمتى. مش لازم دقة، الإحساس كفاية.',
    ),
    why: L(
      'CBT-I always begins with a sleep diary: you cannot adjust what you have not measured.',
      'يبدأ العلاج المعرفي السلوكي دائما بمذكرة نوم: لا يمكنك ضبط ما لم تقسه.',
      'العلاج المعرفي السلوكي دايما بيبدأ بمذكرة نوم: ماتقدرش تظبط حاجة ماقستهاش.',
    ),
  },
  {
    n: 2,
    title: L('Anchor the morning', 'ثبت الصباح', 'ثبت الصبح'),
    action: L(
      'Pick ONE wake-up time you can keep every day — including weekends — and set that alarm now. Tonight, sleep whenever you feel sleepy.',
      'اختر موعد استيقاظ واحدا تستطيع الالتزام به كل يوم — حتى نهاية الأسبوع — واضبط المنبه الآن. أما الليلة فنم متى شعرت بالنعاس.',
      'اختار ميعاد صحيان واحد تقدر تلتزم بيه كل يوم، حتى في الأجازة، واظبط المنبه دلوقتي. أما الليلة فنام لما تنعس.',
    ),
    why: L(
      'A fixed wake time is the strongest single lever on the body clock; bedtime follows it, not the reverse.',
      'موعد الاستيقاظ الثابت أقوى رافعة منفردة لساعة الجسد؛ وموعد النوم يتبعه لا العكس.',
      'ميعاد الصحيان الثابت أقوى حاجة لوحدها بتظبط ساعة جسمك؛ وميعاد النوم بيمشي وراه مش العكس.',
    ),
  },
  {
    n: 3,
    title: L('Morning light', 'ضوء الصباح', 'نور الصبح'),
    action: L(
      'Within an hour of waking, get 10–30 minutes of bright light — sunlight if possible, a balcony or window seat counts.',
      'خلال ساعة من استيقاظك، احصل على 10–30 دقيقة من ضوء ساطع — الشمس إن أمكن، وتكفي شرفة أو مقعد قرب النافذة.',
      'في أول ساعة بعد ما تصحى، خد من 10 لـ30 دقيقة نور قوي، الشمس لو ينفع، وبلكونة أو كرسي جنب الشباك كفاية.',
    ),
    why: L(
      'Morning light advances and stabilises the circadian clock, making sleepiness arrive on time at night.',
      'ضوء الصباح يقدم الساعة اليومية ويثبتها، فيصل النعاس في موعده ليلا.',
      'نور الصبح بيقدم ساعتك اليومية ويثبتها، فالنعاس ييجي في ميعاده بالليل.',
    ),
  },
  {
    n: 4,
    title: L('Caffeine curfew', 'حظر الكافيين', 'وقف الكافيين'),
    action: L(
      'No caffeine after roughly 2 p.m. today — coffee, tea, cola, and energy drinks all count.',
      'لا كافيين بعد نحو الثانية ظهرا اليوم — القهوة والشاي والكولا ومشروبات الطاقة كلها محسوبة.',
      'مفيش كافيين بعد الساعة 2 الضهر تقريبا النهارده، القهوة والشاي والكولا ومشروبات الطاقة كلهم محسوبين.',
    ),
    why: L(
      "Caffeine's half-life is ~5–6 hours; an afternoon cup still occupies its receptors at midnight.",
      'عمر الكافيين النصفي نحو 5–6 ساعات؛ ففنجان العصر ما يزال يشغل مستقبلاته في منتصف الليل.',
    ),
  },
  {
    n: 5,
    title: L('The bed is for sleep', 'السرير للنوم', 'السرير للنوم'),
    action: L(
      'From tonight: no phone, work, or eating in bed. Bed = sleep (and intimacy) only. If you want to scroll, do it in a chair.',
      'من الليلة: لا هاتف ولا عمل ولا أكل في السرير. السرير = نوم (وعلاقة زوجية) فقط. إن أردت التصفح فمن كرسي.',
      'من الليلة: لا موبايل ولا شغل ولا أكل في السرير. السرير = نوم (وعلاقة زوجية) وبس. لو عايز تقلب في الموبايل اقعد على كرسي.',
    ),
    why: L(
      'Stimulus control (Bootzin, 1972): the brain learns by association — a bed used only for sleep starts triggering sleep.',
      'التحكم بالمثيرات (بوتزين 1972): يتعلم الدماغ بالاقتران — والسرير المخصص للنوم وحده يبدأ باستدعاء النوم.',
    ),
  },
  {
    n: 6,
    title: L('The 20-minute rule', 'قاعدة العشرين دقيقة', 'قاعدة العشرين دقيقة'),
    action: L(
      "If you're awake and frustrated for what feels like ~20 minutes, leave the bed. Sit in dim light, do something dull, return only when your eyes are heavy.",
      'إذا بقيت مستيقظا منزعجا لما يشبه 20 دقيقة، فغادر السرير. اجلس في ضوء خافت، وافعل شيئا مملا، ولا تعد إلا حين تثقل عيناك.',
    ),
    why: L(
      'Lying awake teaches the brain that bed = wakefulness. Leaving breaks the association; sleepiness brings you back honestly.',
      'البقاء مستيقظا في السرير يعلم الدماغ أن السرير = يقظة. المغادرة تكسر هذا الاقتران، والنعاس يعيدك بصدق.',
      'إنك تفضل صاحي في السرير بيعلم دماغك إن السرير = صحيان. لما تقوم بتكسر الربط ده، والنعاس هو اللي بيرجعك بجد.',
    ),
    route: '/rescue',
  },
  {
    n: 7,
    title: L('Wind-down hour', 'ساعة التهدئة', 'ساعة التهدية'),
    action: L(
      'Build a fixed last hour: lights dimmed, screens away or warm-filtered, one quiet routine (shower, reading, stretching) in the same order.',
      'ابن ساعة أخيرة ثابتة: أضواء خافتة، وشاشات بعيدة أو بمرشح دافئ، وروتين هادئ واحد (استحمام، قراءة، تمدد) بالترتيب نفسه.',
      'اعمل آخر ساعة ثابتة: نور خافت، وشاشات بعيد أو بفلتر دافي، وروتين هادي واحد (دش، قراية، فرد جسم) بنفس الترتيب.',
    ),
    why: L(
      'A repeated pre-sleep sequence becomes a conditioned cue — the routine itself starts making you sleepy.',
      'التسلسل المتكرر قبل النوم يصبح إشارة شرطية — فالروتين نفسه يبدأ بجلب النعاس.',
      'لما تعمل نفس الخطوات كل ليلة قبل النوم بتبقى إشارة، والروتين نفسه بيبدأ يجيب النعاس.',
    ),
  },
  {
    n: 8,
    title: L('Unload the mind — early', 'أفرغ العقل مبكرا', 'فضي دماغك بدري'),
    action: L(
      'Two hours before bed, take 10 minutes with paper: dump every worry and tomorrow-task, and give each one a next step. Close the notebook with the day.',
      'قبل النوم بساعتين، خذ 10 دقائق مع ورقة: أفرغ كل هم ومهمة غد، واكتب لكل خطوة تالية. ثم أغلق الدفتر مع اليوم.',
      'قبل النوم بساعتين، خد 10 دقايق مع ورقة: فضي كل هم وكل مشوار لبكرة، واكتب لكل واحد الخطوة الجاية. وبعدين اقفل الكشكول مع اليوم.',
    ),
    why: L(
      '"Constructive worry" (scheduled worry time) reliably reduces pre-sleep cognitive arousal in trials.',
      '«القلق البناء» (وقت قلق مجدول) يقلل الاستثارة الذهنية قبل النوم بثبات في التجارب.',
    ),
    route: '/worry',
  },
  {
    n: 9,
    title: L('Body night', 'ليلة الجسد', 'ليلة الجسم'),
    action: L(
      'In bed tonight, run one full body practice: muscle release or a slow body scan. Nothing else to achieve.',
      'في السرير الليلة، طبق ممارسة جسدية كاملة واحدة: ترخية العضلات أو مسح الجسد البطيء. لا شيء آخر مطلوب.',
      'في السرير الليلة، اعمل تمرين جسم واحد كامل: إرخاء العضلات أو مسح الجسم البطيء. مفيش حاجة تانية مطلوبة.',
    ),
    why: L(
      'Relaxation therapies are "standard" treatments in AASM practice parameters for chronic insomnia.',
      'علاجات الاسترخاء علاجات «قياسية» في معايير الأكاديمية الأمريكية لطب النوم للأرق المزمن.',
    ),
    route: '/pmr',
  },
  {
    n: 10,
    title: L('Breath night', 'ليلة النفس', 'ليلة النفس'),
    action: L(
      'Lights out, then ten slow 4·7·8 cycles — inhale 4, hold 7, exhale 8. If the mind wanders, return to counting.',
      'أطفئ الضوء ثم عشر دورات بطيئة 4·7·8 — شهيق 4، إمساك 7، زفير 8. إن شرد الذهن فعد إلى العد.',
      'اطفي النور وبعدين عشر لفات بطيئة 4·7·8: شهيق 4، كتم 7، زفير 8. لو سرحت ارجع للعد.',
    ),
    why: L(
      'Long exhalations engage the parasympathetic system and slow the heart — the physiology of "safe to sleep".',
      'الزفير الطويل يشغل الجهاز نظير الودي ويبطئ القلب — وهي فسيولوجيا «الأمان للنوم».',
      'الزفير الطويل بيشغل الجهاز اللي بيهدي الجسم وبيبطأ القلب، وده إحساس «انت في أمان، نام».',
    ),
    route: '/breathe',
  },
  {
    n: 11,
    title: L('Quiet the mind', 'تهدئة العقل', 'هدي دماغك'),
    action: L(
      'Tonight, replace trying-to-sleep with a cognitive tool: the shuffle, one neutral scene, or slow counting. Pick one and stay with it.',
      'الليلة، استبدل محاولة النوم بأداة ذهنية: الخلط الذهني، أو مشهد محايد واحد، أو عد بطيء. اختر واحدة والزمها.',
      'الليلة، بدل ما تحاول تنام، استخدم أداة للدماغ: اللخبطة الذهنية، أو منظر محايد واحد، أو عد بطيء. اختار واحدة وامسك فيها.',
    ),
    why: L(
      'Racing thought blocks sleep onset; giving attention a boring, low-stakes task lets sleep arrive uninvited.',
      'التفكير المتسارع يمنع بدء النوم؛ ومنح الانتباه مهمة مملة بلا رهانات يدع النوم يصل دون دعوة.',
      'التفكير اللي بيجري بيمنع النوم يبدأ؛ ولما تدي انتباهك حاجة مملة مالهاش لازمة، النوم بييجي من غير ما تناديه.',
    ),
    route: '/shuffle',
  },
  {
    n: 12,
    title: L('Right-size the night', 'ضبط حجم الليل', 'ظبّط طول الليل'),
    action: L(
      'Estimate honestly: how many hours do you actually SLEEP (not lie in bed)? Tonight go to bed only that many hours before your fixed wake time — not earlier. Never under 5½ hours.',
      'قدر بصدق: كم ساعة تنامها فعلا (لا التي تقضيها في السرير)؟ الليلة ادخل السرير قبل موعد استيقاظك الثابت بهذا القدر فقط — لا أبكر. ولا تنزل عن 5 ساعات ونصف أبدا.',
      'قدر بصراحة: بتنام كام ساعة فعلا (مش اللي بتقضيها في السرير)؟ الليلة ادخل السرير قبل ميعاد صحيانك الثابت بالمدة دي بس، مش بدري عن كده. وما تنزلش عن 5 ساعات ونص أبدا.',
    ),
    why: L(
      'A gentle taste of sleep restriction — the most effective single CBT-I component: less time in bed compresses sleep and deepens it.',
      'لمسة لطيفة من تقييد النوم — أنجع مكون منفرد في العلاج: تقليل زمن السرير يضغط النوم ويعمقه.',
    ),
  },
  {
    n: 13,
    title: L('Befriend the wobble', 'صادق التعثر', 'صاحب الليلة الوحشة'),
    action: L(
      "Expect a rough night sometimes — it isn't relapse, it's weather. Tonight, if sleep is slow, say: 'resting is enough' and stay with a calm practice instead of fighting.",
      'توقع ليلة متعثرة أحيانا — ليست انتكاسة بل تقلب جو. الليلة، إن تباطأ النوم فقل: «الراحة تكفي» والزم ممارسة هادئة بدل القتال.',
    ),
    why: L(
      'Cognitive restructuring: catastrophic beliefs about one bad night are themselves a driver of chronic insomnia.',
      'إعادة البناء المعرفي: الأفكار الكارثية عن ليلة سيئة واحدة هي نفسها من محركات الأرق المزمن.',
    ),
    route: '/paradox',
  },
  {
    n: 14,
    title: L('Your own protocol', 'بروتوكولك الخاص', 'البروتوكول بتاعك'),
    action: L(
      'Open your personal map and pick the 2–3 practices with your best record. Write your protocol: fixed wake time + wind-down hour + your top tools. That is your plan now.',
      'افتح خريطتك الشخصية واختر أفضل ممارستين أو ثلاث في سجلك. اكتب بروتوكولك: موعد استيقاظ ثابت + ساعة تهدئة + أدواتك الأنجح. هذه خطتك الآن.',
      'افتح خريطتك الشخصية واختار أحسن حاجتين أو تلاتة في سجلك. اكتب البروتوكول بتاعك: ميعاد صحيان ثابت + ساعة تهدية + الأدوات اللي نفعت معاك. دي خطتك دلوقتي.',
    ),
    why: L(
      'Maintenance is personalised: what you measured on yourself beats any generic list. If insomnia persists most nights beyond a month, see a clinician for full CBT-I.',
      'الاستمرار شخصي: ما قسته على نفسك يتفوق على أي قائمة عامة. وإن استمر الأرق معظم الليالي بعد شهر، فراجع مختصا لعلاج كامل.',
    ),
    route: '/insights',
  },
];

export interface ProgramProgress {
  startedAt: string; // YYYY-MM-DD
  done: number[];
  /** Night number → the local day (YYYY-MM-DD) it was completed. */
  doneOn?: Record<string, string>;
}

export function todayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const dayNumber = (key: string): number => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
};

export async function loadProgress(): Promise<ProgramProgress | null> {
  try {
    const raw = await AsyncStorage.getItem(PROGRAM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProgramProgress;
    if (typeof parsed?.startedAt !== 'string' || !Array.isArray(parsed?.done)) return null;
    const done = parsed.done.filter((n) => Number.isInteger(n) && n >= 1 && n <= PROGRAM.length);
    return { ...parsed, done };
  } catch {
    return null;
  }
}

export async function startProgram(): Promise<ProgramProgress> {
  const fresh: ProgramProgress = { startedAt: todayKey(), done: [], doneOn: {} };
  await AsyncStorage.setItem(PROGRAM_KEY, JSON.stringify(fresh)).catch(() => undefined);
  return fresh;
}

/** Tick or un-tick a night; a tick remembers the day it happened. */
export function toggleNight(progress: ProgramProgress, n: number, now: Date = new Date()): ProgramProgress {
  const doneOn = { ...(progress.doneOn ?? {}) };
  if (progress.done.includes(n)) {
    delete doneOn[String(n)];
    return { ...progress, done: progress.done.filter((d) => d !== n), doneOn };
  }
  doneOn[String(n)] = todayKey(now);
  return { ...progress, done: [...progress.done, n], doneOn };
}

export async function markDone(progress: ProgramProgress, n: number): Promise<ProgramProgress> {
  const next = toggleNight(progress, n);
  await AsyncStorage.setItem(PROGRAM_KEY, JSON.stringify(next)).catch(() => undefined);
  return next;
}

/**
 * Highest night open right now. The program moves at most one night per
 * calendar day (the pacing is part of the treatment), but it never runs ahead
 * of the person and never punishes a gap: miss three days and the next night
 * is simply waiting where you left it.
 */
export function unlockedNights(progress: ProgramProgress, now: Date = new Date()): number {
  const done = [...progress.done].sort((a, b) => a - b);
  let reached = 0; // highest night in an unbroken run from night 1
  while (done.includes(reached + 1)) reached += 1;

  const today = todayKey(now);
  const finishedToday = Object.values(progress.doneOn ?? {}).includes(today);
  const paced = finishedToday ? Math.max(1, reached) : reached + 1;

  // Progress saved before completion dates existed opened by calendar day;
  // keep whatever those people could already read.
  const legacy = progress.doneOn
    ? 0
    : Math.floor((dayNumber(today) - dayNumber(progress.startedAt))) + 1;

  return Math.max(1, Math.min(PROGRAM.length, Math.max(paced, legacy)));
}

/** "Night X of 14": the next night to do, or null once all 14 are done. */
export function currentNight(progress: ProgramProgress): number | null {
  const next = PROGRAM.find((night) => !progress.done.includes(night.n));
  return next ? next.n : null;
}

/**
 * Consecutive days with a completed night, counting back from today (or from
 * yesterday, so the streak doesn't look broken before tonight's step is done).
 */
export function programStreak(progress: ProgramProgress, now: Date = new Date()): number {
  const days = new Set(Object.values(progress.doneOn ?? {}).map(dayNumber));
  if (days.size === 0) return 0;
  let day = dayNumber(todayKey(now));
  if (!days.has(day)) day -= 1;
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

export type Milestone = 'week1' | 'complete';

/** A milestone reached by THIS completion (7 or 14 nights done), if any. */
export function milestoneFor(before: ProgramProgress, after: ProgramProgress): Milestone | null {
  if (after.done.length <= before.done.length) return null;
  if (after.done.length === PROGRAM.length) return 'complete';
  if (after.done.length === 7) return 'week1';
  return null;
}
