/**
 * First-run sleep profile — three quick, skippable questions:
 *
 *   1. Why can't you sleep?      (racing mind / waking at night / hard to drift off / noise)
 *   2. When do you usually sleep? (becomes the bedtime every planner and reminder uses)
 *   3. What do you like to hear?  (rain / sea / steady noise / fan / stories / silence)
 *
 * The answers stay on the device (AsyncStorage) and decide one thing: which tool
 * the person is sent to first, plus two follow-ups. Nothing is sent anywhere.
 *
 * `recommendPlan` is pure so the mapping from answers to tools is testable.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Localized } from '@/lib/i18n';

export type Reason = 'racing' | 'waking' | 'onset' | 'noise';
export type BedtimeSlot = 'before22' | 'to23' | 'to24' | 'after24';
export type SoundPref = 'rain' | 'ocean' | 'noise' | 'fan' | 'stories' | 'silence';

/** Every answer is optional — each question can be skipped. */
export interface SleepProfile {
  reason?: Reason;
  bedtime?: BedtimeSlot;
  sound?: SoundPref;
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

export const QUESTIONS: [Question<Reason>, Question<BedtimeSlot>, Question<SoundPref>] = [
  {
    key: 'reason',
    title: L('Why is sleep hard for you?', 'لماذا يصعب عليك النوم؟', 'ليه مش بتعرف تنام؟'),
    options: [
      { id: 'racing', label: L('My mind won’t switch off', 'عقلي لا يتوقف عن التفكير', 'دماغي شغّالة ومش بتبطّل') },
      { id: 'waking', label: L('I wake up in the night', 'أستيقظ في منتصف الليل', 'بصحى بالليل') },
      { id: 'onset', label: L('It takes me ages to fall asleep', 'يصعب عليّ أن أبدأ النوم', 'صعب أبدأ أنام') },
      { id: 'noise', label: L('Noise around me', 'الضوضاء من حولي', 'دوشة حواليّا') },
    ],
  },
  {
    key: 'bedtime',
    title: L('When do you usually go to sleep?', 'متى تنام عادةً؟', 'بتنام عادةً إمتى؟'),
    options: [
      { id: 'before22', label: L('Before 10 p.m.', 'قبل العاشرة مساءً', 'قبل ١٠ بالليل') },
      { id: 'to23', label: L('10 – 11 p.m.', 'بين العاشرة والحادية عشرة', 'من ١٠ لـ ١١') },
      { id: 'to24', label: L('11 p.m. – midnight', 'بين الحادية عشرة ومنتصف الليل', 'من ١١ لـ ١٢') },
      { id: 'after24', label: L('After midnight', 'بعد منتصف الليل', 'بعد ١٢ بالليل') },
    ],
  },
  {
    key: 'sound',
    title: L('What do you like to listen to?', 'ماذا تحب أن تسمع؟', 'بتحب تسمع إيه؟'),
    options: [
      { id: 'rain', label: L('Rain', 'صوت المطر', 'صوت المطر') },
      { id: 'ocean', label: L('Sea and nature', 'البحر والطبيعة', 'البحر والطبيعة') },
      { id: 'noise', label: L('Steady noise (brown / white)', 'ضوضاء ثابتة (بنّية / بيضاء)', 'دوشة ثابتة (بني / أبيض)') },
      { id: 'fan', label: L('A fan', 'صوت مروحة', 'صوت مروحة') },
      { id: 'stories', label: L('Sleep stories', 'قصص النوم', 'حواديت النوم') },
      { id: 'silence', label: L('Silence', 'الهدوء التام', 'سكوت خالص') },
    ],
  },
];

/** The bedtime each slot stands for — the middle of the range. */
export const BEDTIME_FOR_SLOT: Record<BedtimeSlot, { hour: number; minute: number }> = {
  before22: { hour: 21, minute: 30 },
  to23: { hour: 22, minute: 30 },
  to24: { hour: 23, minute: 30 },
  after24: { hour: 0, minute: 30 },
};

/** The sound to start for each preference (all in the permanently free tier). */
export const TRACK_FOR_SOUND: Record<Exclude<SoundPref, 'stories' | 'silence'>, string> = {
  rain: 'rain-soft',
  ocean: 'waves-real',
  noise: 'brown-deep',
  fan: 'fan-turn',
};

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
  stories: {
    route: '/stories',
    title: L('Sleep stories', 'قصص النوم', 'حواديت النوم'),
    why: L('A calm voice gives the mind somewhere to rest.', 'صوت هادئ يمنح العقل مكانًا يستريح فيه.', 'صوت هادي بيدّي دماغك مكان ترتاح فيه.'),
  },
};

const soundItem = (sound: SoundPref | undefined): PlanItem | null => {
  if (!sound || sound === 'silence') return null;
  if (sound === 'stories') return ITEMS.stories;
  return {
    route: `/player/${TRACK_FOR_SOUND[sound]}`,
    title: L('Your sound tonight', 'صوتك الليلة', 'صوتك الليلة'),
    why: L(
      'A steady sound masks the sudden noises that wake you.',
      'الصوت الثابت يُخفي الضجيج المفاجئ الذي يوقظك.',
      'الصوت الثابت بيغطّي على الدوشة المفاجئة اللي بتصحّيك.',
    ),
  };
};

/** The first tool for each reason. Noise goes straight to a sound. */
const FIRST_FOR_REASON: Record<Reason, string> = {
  racing: 'shuffle',
  waking: 'rescue',
  onset: 'program',
  noise: 'sound',
};

/** Second choice when the first one is already taken. */
const SECOND_FOR_REASON: Record<Reason, string> = {
  racing: 'worry',
  waking: 'bodyscan',
  onset: 'breathe',
  noise: 'breathe',
};

/**
 * Up to three tools, most relevant first. The first one is where the person is
 * sent when they finish the questions. Works with any answer skipped.
 */
export function recommendPlan(profile: SleepProfile): PlanItem[] {
  // With no preference (or silence) a noise-led plan still gets brown noise.
  const sound = soundItem(profile.sound) ?? (soundItem('noise') as PlanItem);
  const pickItem = (id: string): PlanItem => (id === 'sound' ? sound : ITEMS[id]);

  const ids: string[] = [];
  if (profile.reason) {
    ids.push(FIRST_FOR_REASON[profile.reason], SECOND_FOR_REASON[profile.reason]);
  } else {
    ids.push('breathe');
  }
  // The preferred sound (or stories) rides along unless the person asked for silence.
  if (profile.sound !== 'silence') ids.push('sound');
  for (const fallback of ['breathe', 'program', 'rescue']) ids.push(fallback);

  const unique = ids.filter((id, i) => ids.indexOf(id) === i);
  return unique.slice(0, 3).map(pickItem);
}

export const PROFILE_KEY = 'namflix.sleepProfile.v2';

const REASONS: readonly Reason[] = ['racing', 'waking', 'onset', 'noise'];
const SLOTS: readonly BedtimeSlot[] = ['before22', 'to23', 'to24', 'after24'];
const SOUNDS: readonly SoundPref[] = ['rain', 'ocean', 'noise', 'fan', 'stories', 'silence'];

/** Keep only fields with a known value — storage is not trusted. */
export function sanitizeProfile(raw: unknown): SleepProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const profile: SleepProfile = {
    ...(REASONS.includes(r.reason as Reason) ? { reason: r.reason as Reason } : {}),
    ...(SLOTS.includes(r.bedtime as BedtimeSlot) ? { bedtime: r.bedtime as BedtimeSlot } : {}),
    ...(SOUNDS.includes(r.sound as SoundPref) ? { sound: r.sound as SoundPref } : {}),
  };
  return Object.keys(profile).length > 0 ? profile : null;
}

export async function saveProfile(profile: SleepProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile)).catch(() => undefined);
}

export async function loadProfile(): Promise<SleepProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    return raw ? sanitizeProfile(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}
