/**
 * "Tip of the night" — one practical, evidence-based sleep habit on the home
 * screen, changing once per night so there is a reason to open the app daily.
 * Distinct from `sleepTips.ts` (soft captions shown while a sound plays):
 * these are daytime-actionable habits drawn from CBT-I and sleep hygiene
 * guidance, worded in Modern Standard Arabic.
 */

import type { Localized } from '@/lib/i18n';

const L = (en: string, ar: string): Localized => ({ en, ar });

export const NIGHT_TIPS: Localized[] = [
  L('Get up at the same time every day — weekends too. A fixed wake time anchors your body clock more than a fixed bedtime.', 'استيقظ في الموعد نفسه كل يوم، حتى في العطلات. فموعد الاستيقاظ الثابت يضبط ساعتك البيولوجية أكثر من موعد النوم.'),
  L('Go to bed when you feel sleepy, not just tired. Sleepiness is heavy eyelids; tiredness is a drained body.', 'اذهب إلى السرير حين تشعر بالنعاس لا بالتعب فحسب. النعاس ثِقل في الجفون، والتعب إرهاق في الجسد.'),
  L('If you’re awake for what feels like 20 minutes, get up. Do something dull in dim light, and return when sleepy.', 'إن بقيت مستيقظًا ما يقارب عشرين دقيقة فانهض. افعل شيئًا رتيبًا في ضوء خافت، وعُد حين يأتيك النعاس.'),
  L('Keep the bed for sleep. Working or scrolling in bed teaches your brain that the bed is a place to be alert.', 'اجعل السرير للنوم وحده. فالعمل أو التصفّح فيه يعلّم دماغك أنه مكان لليقظة.'),
  L('Stop caffeine about eight hours before bed. Half of it is still in your blood six hours later.', 'توقّف عن الكافيين قبل النوم بنحو ثماني ساعات، فنصفه يبقى في دمك بعد ست ساعات.'),
  L('Get daylight in your eyes within an hour of waking. Morning light sets tonight’s melatonin timing.', 'عرّض عينيك لضوء النهار خلال ساعة من استيقاظك، فضوء الصباح يضبط توقيت الميلاتونين في الليلة التالية.'),
  L('Dim the lights an hour before bed. Bright evening light delays the signal that it’s time to sleep.', 'خفّف الإضاءة قبل النوم بساعة، فالضوء الساطع مساءً يؤخّر إشارة النوم في جسدك.'),
  L('Keep your bedroom cool — around 18–20 °C. Your core temperature needs to drop for sleep to begin.', 'اجعل غرفتك باردة نسبيًّا، بين ١٨ و٢٠ درجة تقريبًا، فحرارة الجسم الداخلية تنخفض كي يبدأ النوم.'),
  L('A warm shower 1–2 hours before bed helps: as your skin cools afterwards, your core temperature falls.', 'الاستحمام بماء دافئ قبل النوم بساعة أو ساعتين يساعد، إذ تنخفض حرارة جسمك الداخلية حين يبرد جلدك بعده.'),
  L('Write tomorrow’s to-do list before bed. Offloading tasks onto paper can help you fall asleep faster.', 'اكتب مهام الغد قبل النوم، فنقلها من ذهنك إلى الورق قد يساعدك على النوم أسرع.'),
  L('Avoid heavy meals in the last two to three hours before bed. Digestion keeps the body working.', 'تجنّب الوجبات الثقيلة في الساعتين أو الثلاث الأخيرة قبل النوم، فالهضم يُبقي الجسد في عمل.'),
  L('Alcohol may make you drowsy, but it fragments sleep in the second half of the night.', 'قد يُشعرك الكحول بالنعاس، لكنه يقطّع النوم في النصف الثاني من الليل.'),
  L('Regular exercise deepens sleep. Finish intense workouts a few hours before bedtime.', 'الرياضة المنتظمة تُعمّق النوم، على أن تنتهي التمارين الشاقة قبل موعد نومك بساعات.'),
  L('Keep naps short — under 30 minutes, and before mid-afternoon — so they don’t steal tonight’s sleep.', 'اجعل القيلولة قصيرة، أقل من نصف ساعة وقبل العصر، كي لا تسرق من نوم الليل.'),
  L('Turn the clock away from you. Checking the time at night raises worry and keeps you awake.', 'أدِر الساعة بعيدًا عنك، فمراقبة الوقت ليلًا تزيد القلق وتُطيل السهر.'),
  L('Don’t try hard to sleep. Effort is arousal — let sleep come to you instead.', 'لا تُجهد نفسك كي تنام، فالجهد استثارة. دَع النوم يأتي إليك.'),
  L('A short wind-down routine — the same steps each night — becomes a cue your body learns to follow.', 'روتين تهدئة قصير بالخطوات نفسها كل ليلة يصبح إشارة يتعلّم جسدك اتّباعها.'),
  L('Put your phone out of reach once you’re in bed. If you need sound, start it before lying down.', 'ضع هاتفك بعيدًا عن متناولك حين تستلقي، وإن احتجت صوتًا فشغّله قبل أن تتمدّد.'),
  L('Keep the room dark. Even dim light through closed eyelids can make sleep lighter.', 'اجعل الغرفة مظلمة، فحتى الضوء الخافت عبر الجفون المغمضة قد يجعل النوم أخفّ.'),
  L('Steady background sound can mask sudden noises that would otherwise wake you.', 'الصوت الهادئ المتواصل في الخلفية يُخفي الضجيج المفاجئ الذي قد يوقظك.'),
  L('One bad night is normal and doesn’t ruin tomorrow. Keep your usual wake time — sleep pressure will do the rest.', 'الليلة السيئة أمر عادي ولا تُفسد الغد. حافظ على موعد استيقاظك المعتاد، وسيتكفّل ضغط النوم بالباقي.'),
  L('Schedule 15 minutes of “worry time” in the early evening, so worries have a place that isn’t your pillow.', 'خصّص ربع ساعة للقلق في أول المساء، كي يكون لهمومك مكان غير وسادتك.'),
  L('Nicotine is a stimulant. Avoid it in the hours before bed and during night wakings.', 'النيكوتين منبّه، فتجنّبه في الساعات التي تسبق النوم وعند الاستيقاظ ليلًا.'),
  L('Drink enough in the day and less in the last two hours before bed, so you don’t wake to use the bathroom.', 'اشرب كفايتك في النهار وقلّل في الساعتين الأخيرتين قبل النوم، كي لا توقظك الحاجة إلى الحمّام.'),
  L('Most adults need 7–9 hours. If you wake refreshed without an alarm on holidays, that’s your number.', 'يحتاج أغلب البالغين من سبع إلى تسع ساعات. وإن استيقظت نشيطًا بلا منبّه في العطلات، فتلك حاجتك.'),
  L('Trouble sleeping three nights a week for three months or more? Talk to a doctor — insomnia is very treatable.', 'إن عانيت صعوبة النوم ثلاث ليالٍ في الأسبوع لثلاثة أشهر أو أكثر، فاستشر طبيبًا؛ فالأرق قابل للعلاج إلى حدٍّ كبير.'),
  L('Loud snoring with pauses in breathing can be sleep apnoea. It’s worth a medical check.', 'الشخير العالي مع توقّفات في التنفّس قد يكون انقطاعًا للنفس أثناء النوم، ويستحق فحصًا طبيًّا.'),
  L('Waking briefly at night is normal. What matters is drifting back without watching the clock.', 'الاستيقاظ القصير ليلًا أمر طبيعي، والمهم أن تعود إلى النوم دون أن تراقب الساعة.'),
];

/** Local calendar day number — stable for the whole night, changes at midnight. */
function dayIndex(date: Date): number {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(utc / 86_400_000);
}

/**
 * Tonight's tip. Before 5 a.m. counts as the previous evening, so the tip a
 * person read at 11 p.m. is still the one they see at 2 a.m.
 */
export function tipForNight(now: Date = new Date(), tips: Localized[] = NIGHT_TIPS): Localized {
  const evening = new Date(now);
  if (evening.getHours() < 5) evening.setDate(evening.getDate() - 1);
  const i = ((dayIndex(evening) % tips.length) + tips.length) % tips.length;
  return tips[i];
}

/** Hours that count as "night" for the home screen's bedtime layout. */
export const NIGHT_START_HOUR = 21;
export const NIGHT_END_HOUR = 5;

export function isNightTime(now: Date = new Date()): boolean {
  const h = now.getHours();
  return h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR;
}
