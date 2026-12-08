import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Localized } from '@/lib/i18n';

/**
 * Sleep-belief check — the cognitive half of CBT-I.
 *
 * People with insomnia hold more unhelpful beliefs about sleep than good
 * sleepers (Carney et al., 2010, J Psychosom Res, n = 1,384), and loosening
 * them tracks improvement after treatment. The statements below are written
 * for Namflix around the same themes; they are NOT the copyrighted DBAS-16
 * items, and the score is not a clinical scale — it only picks which beliefs
 * to reframe first.
 */

const L = (en: string, ar: string, eg?: string): Localized => ({ en, ar, eg });

export const AGREE_MIN = 0;
export const AGREE_MAX = 4;
/** A rating at or above this marks a belief worth working on. */
export const STRONG_AGREE = 3;
const STORE_KEY = 'namflix.sleepBeliefs';

export interface SleepBelief {
  id: string;
  statement: Localized;
  reframe: Localized;
}

export const SLEEP_BELIEFS: readonly SleepBelief[] = [
  {
    id: 'eight-hours',
    statement: L(
      'I need a full eight hours or I cannot function.',
      'أحتاج إلى ثماني ساعات كاملة وإلا لن أستطيع أداء يومي.',
      'لازم أنام تمن ساعات كاملين وإلا مش هعرف أعيش يومي.',
    ),
    reframe: L(
      'Sleep need differs from person to person — for most adults it falls somewhere between seven and nine hours, not on one fixed number. Chasing an exact figure adds pressure, and pressure keeps you awake.',
      'تختلف حاجة النوم من شخص إلى آخر، وتقع عند أغلب البالغين بين سبع ساعات وتسع، لا عند رقم واحد ثابت. وملاحقة رقم بعينه تزيد الضغط، والضغط يُبقيك مستيقظًا.',
      'احتياج النوم بيختلف من واحد للتاني، وعند أغلب الكبار بيبقى بين سبع وتسع ساعات، مش رقم واحد ثابت. ولمّا تجري ورا رقم معيّن الضغط بيزيد، والضغط بيصحّيك.',
    ),
  },
  {
    id: 'ruined-day',
    statement: L(
      'One bad night will ruin the whole of tomorrow.',
      'ليلة سيئة واحدة ستُفسد يوم الغد كلّه.',
      'ليلة وحشة واحدة هتبوّظ بكرة كلّه.',
    ),
    reframe: L(
      'When people with insomnia are tested objectively, their daytime performance is usually affected less than they expect. You have very likely had good moments after bad nights before.',
      'حين يُختبر أداء المصابين بالأرق اختبارًا موضوعيًا يتبيّن عادةً أنه تأثّر أقلّ ممّا يتوقّعون. ومن المرجّح أنك مررتَ بلحظات جيدة بعد ليالٍ سيئة من قبل.',
      'لمّا بيقيسوا أداء الناس اللي عندها أرق بشكل موضوعي، بيطلع عادةً إنه اتأثّر أقل من اللي متوقّعينه. وغالبًا انت نفسك عدّى عليك أوقات حلوة بعد ليالي وحشة قبل كده.',
    ),
  },
  {
    id: 'make-up',
    statement: L(
      'After a poor night I should stay in bed longer or nap to catch up.',
      'بعد ليلة سيئة عليّ أن أبقى في الفراش أطول أو أغفو نهارًا لأعوّض.',
      'بعد ليلة وحشة لازم أفضل في السرير أكتر أو أنام بالنهار عشان أعوّض.',
    ),
    reframe: L(
      'Sleeping in and long naps spend the sleep pressure you need for tonight. A steady wake time is what rebuilds a strong night of sleep.',
      'النوم المتأخّر والقيلولة الطويلة يستهلكان ضغط النوم الذي تحتاجه الليلة. أمّا ثبات موعد الاستيقاظ فهو ما يعيد بناء ليلة نوم قوية.',
      'النوم لحد متأخّر والقيلولة الطويلة بيصرفوا ضغط النوم اللي محتاجه الليلة. لكن ميعاد الصحيان الثابت هو اللي بيرجّعلك ليلة نوم قوية.',
    ),
  },
  {
    id: 'try-harder',
    statement: L(
      'If I try hard enough, I can make myself fall asleep.',
      'إن بذلتُ جهدًا كافيًا أستطيع أن أُجبر نفسي على النوم.',
      'لو اجتهدت كفاية أقدر أجبر نفسي أنام.',
    ),
    reframe: L(
      'Sleep is the one thing effort pushes away: trying raises arousal. The aim is to stop trying and let sleep come to you.',
      'النوم هو الشيء الوحيد الذي يُبعده الجهد، فالمحاولة ترفع الاستثارة. والغاية أن تكفّ عن المحاولة وتدع النوم يأتيك.',
      'النوم هو الحاجة الوحيدة اللي المجهود بيبعّدها، لأن المحاولة بتصحّيك. المطلوب إنك تبطّل تحاول وتسيب النوم ييجيلك.',
    ),
  },
  {
    id: 'lost-control',
    statement: L(
      'I have lost control over my sleep for good.',
      'لقد فقدتُ السيطرة على نومي إلى الأبد.',
      'أنا خلاص فقدت السيطرة على نومي على طول.',
    ),
    reframe: L(
      'Insomnia is one of the most treatable sleep problems: CBT-I helps most people who complete it, and its gains tend to last after treatment ends.',
      'الأرق من أكثر مشكلات النوم قابلية للعلاج: فالعلاج المعرفي السلوكي يفيد أغلب من يُتمّونه، وتدوم مكاسبه عادةً بعد انتهائه.',
      'الأرق من أكتر مشاكل النوم اللي ليها علاج: العلاج المعرفي السلوكي بيفيد أغلب اللي بيكمّلوه، ونتيجته عادةً بتفضل بعد ما يخلص.',
    ),
  },
  {
    id: 'health-harm',
    statement: L(
      'Poor sleep is seriously damaging my health right now.',
      'قلّة نومي تُلحق بصحّتي ضررًا جسيمًا الآن.',
      'قلّة نومي بتأذي صحّتي جامد دلوقتي.',
    ),
    reframe: L(
      'The body protects deep sleep first after short nights, so you get more of what matters most. Worrying about the harm raises arousal more than the lost sleep itself.',
      'يحمي الجسد النوم العميق أولًا بعد الليالي القصيرة، فتحصل على المزيد ممّا يهمّ أكثر. والقلق من الضرر يرفع الاستثارة أكثر ممّا يفعله النوم الضائع نفسه.',
      'جسمك بيحمي النوم العميق الأول بعد الليالي القصيرة، فبتاخد أكتر من الحاجة الأهم. والقلق من الضرر بيصحّيك أكتر من النوم اللي راح نفسه.',
    ),
  },
  {
    id: 'pill',
    statement: L(
      'Without a sleeping pill I will not be able to sleep.',
      'لن أستطيع النوم من دون حبّة منوّمة.',
      'مش هعرف أنام من غير حباية منوّمة.',
    ),
    reframe: L(
      'Guidelines recommend CBT-I before sleeping pills because its benefits last after you stop. Never change a prescribed medicine without your doctor, but your own skills can carry more of the load.',
      'توصي الإرشادات بالعلاج المعرفي السلوكي قبل الحبوب المنوّمة لأن فوائده تدوم بعد التوقّف. لا تغيّر دواءً موصوفًا من دون طبيبك، لكن مهاراتك قادرة على حمل جزء أكبر من العبء.',
      'الإرشادات بتنصح بالعلاج المعرفي السلوكي قبل الحبوب المنوّمة لأن فايدته بتفضل بعد ما توقّف. ما تغيّرش دوا مكتوبلك من غير دكتورك، بس مهاراتك تقدر تشيل جزء أكبر من الحمل.',
    ),
  },
  {
    id: 'stay-in-bed',
    statement: L(
      'If I cannot sleep, the best thing is to stay in bed and keep trying.',
      'إن لم أستطع النوم فالأفضل أن أبقى في الفراش وأواصل المحاولة.',
      'لو مش عارف أنام يبقى الأحسن أفضل في السرير وأكمّل محاولة.',
    ),
    reframe: L(
      'Lying awake teaches the brain that the bed is a place for being awake. If you are wide awake for a long while, get up, do something quiet in dim light, and return only when sleepy.',
      'الاستلقاء يقظًا يعلّم الدماغ أن الفراش مكانٌ لليقظة. فإن طال بقاؤك يقظًا تمامًا فانهض، وافعل شيئًا هادئًا في ضوء خافت، ولا تعُد إلا حين يغلبك النعاس.',
      'إنك تفضل متمدّد وانت صاحي بيعلّم دماغك إن السرير مكان للصحيان. لو طوّلت وانت صاحي خالص قوم، واعمل حاجة هادية في نور خافت، وما ترجعش غير لمّا النعاس يغلبك.',
    ),
  },
];

export type BeliefRatings = Readonly<Record<string, number>>;

/** Beliefs rated at or above STRONG_AGREE, strongest first (stable for ties). */
export function strongBeliefs(ratings: BeliefRatings): SleepBelief[] {
  return SLEEP_BELIEFS.filter((b) => (ratings[b.id] ?? AGREE_MIN) >= STRONG_AGREE).sort(
    (a, b) => (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0),
  );
}

export function isComplete(ratings: BeliefRatings): boolean {
  return SLEEP_BELIEFS.every((b) => typeof ratings[b.id] === 'number');
}

const isRating = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= AGREE_MIN && v <= AGREE_MAX;

export async function loadBeliefRatings(): Promise<BeliefRatings> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(([, v]) => isRating(v)),
    ) as BeliefRatings;
  } catch {
    return {};
  }
}

export async function saveBeliefRatings(ratings: BeliefRatings): Promise<void> {
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify(ratings));
}
