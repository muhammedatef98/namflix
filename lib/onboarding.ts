/**
 * First-run sleep profile — three short questions that turn the welcome flow
 * into a personal plan. The answers stay on the device (AsyncStorage) and only
 * decide which three tools the app recommends first; nothing is sent anywhere.
 *
 * `recommendPlan` is pure so the mapping from answers to tools is testable.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Localized } from '@/lib/i18n';

export type Struggle = 'racing' | 'anxious' | 'waking' | 'schedule';
export type Latency = 'under30' | 'to60' | 'over60';
export type Goal = 'fallFaster' | 'stayAsleep' | 'calmer' | 'routine';

export interface SleepProfile {
  struggle: Struggle;
  latency: Latency;
  goal: Goal;
}

export interface Option<T extends string> {
  id: T;
  label: Localized;
}

export interface Question<T extends string> {
  key: keyof SleepProfile;
  title: Localized;
  options: Option<T>[];
}

const L = (en: string, ar: string, eg?: string): Localized => ({ en, ar, eg });

export const QUESTIONS: [Question<Struggle>, Question<Latency>, Question<Goal>] = [
  {
    key: 'struggle',
    title: L('What keeps you awake most nights?', 'ما الذي يُبقيك مستيقظًا في أغلب الليالي؟', 'إيه اللي بيصحّيك أغلب الليالي؟'),
    options: [
      { id: 'racing', label: L('My mind won’t switch off', 'أفكاري لا تتوقف', 'دماغي مش بتبطّل تفكير') },
      { id: 'anxious', label: L('Worry and tension', 'القلق والتوتر', 'القلق والتوتر') },
      { id: 'waking', label: L('I wake up and can’t fall back', 'أستيقظ ليلًا ولا أعود للنوم', 'بصحى بالليل ومابعرفش أرجع أنام') },
      { id: 'schedule', label: L('My sleep schedule is all over', 'مواعيد نومي غير منتظمة', 'مواعيد نومي ملخبطة') },
    ],
  },
  {
    key: 'latency',
    title: L('How long does it usually take you to fall asleep?', 'كم يستغرق نومك عادةً بعد أن تستلقي؟', 'بتاخد قدّ إيه عادةً لحد ما تنام بعد ما تتمدّد؟'),
    options: [
      { id: 'under30', label: L('Under 30 minutes', 'أقل من ٣٠ دقيقة', 'أقل من نص ساعة') },
      { id: 'to60', label: L('30 to 60 minutes', 'من ٣٠ إلى ٦٠ دقيقة', 'من نص ساعة لساعة') },
      { id: 'over60', label: L('More than an hour', 'أكثر من ساعة', 'أكتر من ساعة') },
    ],
  },
  {
    key: 'goal',
    title: L('What would help you most?', 'ما الذي تريده أكثر من غيره؟', 'إيه أكتر حاجة عايزها؟'),
    options: [
      { id: 'fallFaster', label: L('Fall asleep faster', 'أن أنام أسرع', 'أنام أسرع') },
      { id: 'stayAsleep', label: L('Stay asleep through the night', 'أن يستمر نومي حتى الصباح', 'أفضل نايم لحد الصبح') },
      { id: 'calmer', label: L('A calmer mind at bedtime', 'ذهن أهدأ قبل النوم', 'دماغ أهدى قبل النوم') },
      { id: 'routine', label: L('A steady sleep routine', 'روتين نوم ثابت', 'روتين نوم ثابت') },
    ],
  },
];

export interface PlanItem {
  route: string;
  title: Localized;
  why: Localized;
}

const ITEMS: Record<string, PlanItem> = {
  shuffle: {
    route: '/shuffle',
    title: L('Cognitive shuffle', 'الخلط المعرفي', 'اللخبطة الذهنية'),
    why: L('Gives a busy mind something dull to hold.', 'يمنح العقل المنشغل شيئًا رتيبًا ينشغل به.', 'بيدّي الدماغ المشغولة حاجة مملّة تتلهّى بيها.'),
  },
  worry: {
    route: '/worry',
    title: L('Worry download', 'تفريغ القلق', 'فضّي القلق'),
    why: L('Parks tomorrow’s thoughts on paper, not in bed.', 'يضع أفكار الغد على الورق لا في السرير.', 'بيحطّ أفكار بكرة على الورق مش في السرير.'),
  },
  breathe: {
    route: '/breathe',
    title: L('4·7·8 breathing', 'تنفّس ٤·٧·٨'),
    why: L('A long out-breath slows the heart within minutes.', 'الزفير الطويل يُبطئ القلب في دقائق.', 'الزفير الطويل بيهدّي القلب في دقايق.'),
  },
  pmr: {
    route: '/pmr',
    title: L('Progressive muscle relaxation', 'الاسترخاء العضلي التدريجي', 'إرخاء العضلات خطوة بخطوة'),
    why: L('Releases the tension worry leaves in the body.', 'يُذيب التوتر الذي يتركه القلق في الجسد.', 'بيفكّ الشدّ اللي القلق بيسيبه في جسمك.'),
  },
  rescue: {
    route: '/rescue',
    title: L('3 a.m. Night Rescue', 'إنقاذ الثالثة فجرًا', 'إنقاذ الساعة ٣ الفجر'),
    why: L('A quiet way back to sleep after waking.', 'طريق هادئ للعودة إلى النوم بعد الاستيقاظ.', 'طريقة هادية ترجّعك للنوم بعد ما تصحى.'),
  },
  bodyscan: {
    route: '/bodyscan',
    title: L('Body scan', 'مسح الجسد', 'مسح الجسم'),
    why: L('Moves attention from thoughts to sensation.', 'ينقل الانتباه من الأفكار إلى الإحساس.', 'بينقل انتباهك من الأفكار للإحساس.'),
  },
  program: {
    route: '/program',
    title: L('14-night CBT-I program', 'برنامج ١٤ ليلة للأرق'),
    why: L('The first-line treatment for long-term insomnia.', 'العلاج الأول للأرق المزمن.', 'أول علاج للأرق المزمن.'),
  },
  window: {
    route: '/window',
    title: L('Your sleep window', 'نافذة نومك', 'شبّاك نومك'),
    why: L('A steady window rebuilds sleep pressure.', 'النافذة الثابتة تُعيد بناء الرغبة في النوم.', 'الشبّاك الثابت بيرجّع رغبتك في النوم.'),
  },
  descent: {
    route: '/descent',
    title: L('Your path tonight', 'مسارك الليلة', 'طريقك الليلة'),
    why: L('A guided wind-down that ends in sleep.', 'تهدئة موجَّهة تنتهي بالنوم.', 'تهدية بتمشّيك لحد ما تنام.'),
  },
};

const BY_STRUGGLE: Record<Struggle, [string, string]> = {
  racing: ['shuffle', 'worry'],
  anxious: ['breathe', 'pmr'],
  waking: ['rescue', 'bodyscan'],
  schedule: ['window', 'program'],
};

/**
 * Three tools, most relevant first: two picked by the main struggle, the third
 * by how long sleep takes (long latency points at the structured program).
 */
export function recommendPlan(profile: SleepProfile): PlanItem[] {
  const [first, second] = BY_STRUGGLE[profile.struggle];
  const preferred =
    profile.latency === 'over60' ? 'program' : profile.goal === 'calmer' ? 'breathe' : 'descent';
  const fallbacks = [preferred, 'descent', 'breathe', 'program'];
  const third = fallbacks.find((id) => id !== first && id !== second) ?? 'descent';
  return [first, second, third].map((id) => ITEMS[id]);
}

export const PROFILE_KEY = 'namflix.sleepProfile';

export async function saveProfile(profile: SleepProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile)).catch(() => undefined);
}

export async function loadProfile(): Promise<SleepProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SleepProfile>;
    return parsed.struggle && parsed.latency && parsed.goal ? (parsed as SleepProfile) : null;
  } catch {
    return null;
  }
}
