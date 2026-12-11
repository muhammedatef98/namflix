/**
 * "The science behind the program" — plain-language CBT-I explainer.
 * Every claim here is tied to a reference in SCIENCE_REFERENCES. Keep it that way.
 */
import type { Localized } from '@/lib/i18n';

const L = (en: string, ar: string, eg?: string): Localized => ({ en, ar, eg });

export interface ScienceSection {
  title: Localized;
  body: Localized;
}

export const SCIENCE_SECTIONS: ScienceSection[] = [
  {
    title: L('What is CBT-I?', 'ما هو العلاج المعرفي السلوكي للأرق؟', 'يعني إيه العلاج المعرفي السلوكي للأرق؟'),
    body: L(
      'Cognitive behavioural therapy for insomnia (CBT-I) is a short, structured programme that changes the habits and thoughts that keep insomnia going. It uses no medication.',
      'العلاج المعرفي السلوكي للأرق برنامج قصير ومنظم يغير العادات والأفكار التي تبقي الأرق مستمرا، ولا يعتمد على أي دواء.',
      'ده برنامج قصير ومترتب بيغير العادات والأفكار اللي مخلية الأرق مكمل، ومن غير أي دوا.',
    ),
  },
  {
    title: L('Why it’s recommended first', 'لماذا يوصى به أولا', 'ليه بينصحوا بيه الأول'),
    body: L(
      'The American College of Physicians (2016) recommends CBT-I as the first treatment for chronic insomnia in adults, before sleeping pills. The American Academy of Sleep Medicine (2021) and the European insomnia guideline (2017) say the same.',
      'توصي الكلية الأمريكية للأطباء (2016) بالعلاج المعرفي السلوكي علاجا أول للأرق المزمن لدى البالغين، قبل الحبوب المنومة. وكذلك توصي الأكاديمية الأمريكية لطب النوم (2021) والإرشادات الأوروبية للأرق (2017).',
      'الكلية الأمريكية للأطباء (2016) بتنصح بيه كأول علاج للأرق المزمن عند الكبار، قبل حبوب النوم. والأكاديمية الأمريكية لطب النوم (2021) والإرشادات الأوروبية (2017) بيقولوا نفس الكلام.',
    ),
  },
  {
    title: L('How much it helps', 'ما مقدار فائدته', 'بيفيد قد إيه'),
    body: L(
      'A 2015 meta-analysis of randomised trials (Trauer et al.) found that, on average, people fell asleep about 19 minutes sooner, spent about 26 fewer minutes awake during the night, and slept about 10 percentage points more efficiently.',
      'وجد تحليل جامع لتجارب عشوائية عام 2015 (تراور وزملاؤه) أن الناس في المتوسط صاروا يغفون أسرع بنحو 19 دقيقة، ويقضون نحو 26 دقيقة أقل مستيقظين أثناء الليل، وارتفعت كفاءة نومهم نحو 10 نقاط مئوية.',
      'تحليل كبير لتجارب عشوائية سنة 2015 (تراور وزمايله) لقى إن الناس في المتوسط بقوا بيناموا أسرع بحوالي 19 دقيقة، وبيصحوا بالليل أقل بحوالي 26 دقيقة، وكفاءة نومهم زادت حوالي 10 نقط.',
    ),
  },
  {
    title: L('The parts, and where they are in Namflix', 'مكوناته، وأين تجدها في نامفلكس', 'مكوناته، وتلاقيها فين في نامفلكس'),
    body: L(
      'Sleep diary — measures your nights (Diary).\nSleep window — sleep restriction therapy, from Spielman and colleagues (1987): spend only as long in bed as you actually sleep, then widen it (Sleep Window).\nStimulus control — Bootzin (1972): the bed is for sleep; if you’re awake and restless, get up for a while (Night Rescue).\nThe thinking side — worry, beliefs about sleep, a busy mind (Worry Release, Sleep Beliefs, Cognitive Shuffle, Tomorrow List).\nRelaxation and habits — breathing, muscle release, caffeine timing, wind-down.',
      'مذكرة النوم — تقيس لياليك (المذكرة).\nنافذة النوم — علاج تقييد النوم من سبيلمان وزملائه (1987): تقضي في السرير بقدر ما تنام فعلا، ثم توسع النافذة (نافذة النوم).\nضبط المثيرات — بوتزين (1972): السرير للنوم، وإن بقيت مستيقظا متململا فانهض قليلا (الإنقاذ الليلي).\nالجانب الفكري — القلق، والمعتقدات عن النوم، والعقل المشغول (إطلاق القلق، معتقدات النوم، الخلط الذهني، قائمة الغد).\nالاسترخاء والعادات — التنفس، وترخية العضلات، وتوقيت الكافيين، والتهدئة قبل النوم.',
      'مذكرة النوم — بتقيس لياليك (المذكرة).\nنافذة النوم — علاج تقييد النوم من سبيلمان وزمايله (1987): تقعد في السرير على قد ما بتنام فعلا، وبعدين توسع (نافذة النوم).\nضبط المثيرات — بوتزين (1972): السرير للنوم بس، ولو صاحي ومتضايق قوم شوية (الإنقاذ الليلي).\nالجانب الفكري — القلق، وأفكارك عن النوم، والدماغ المشغولة (إطلاق القلق، معتقدات النوم، الخلط الذهني، قايمة بكرة).\nالاسترخاء والعادات — التنفس، وترخية العضلات، ومواعيد الكافيين، والتهدية قبل النوم.',
    ),
  },
  {
    title: L('What Namflix is — and isn’t', 'ما هو نامفلكس وما ليس هو', 'نامفلكس إيه وإيه لأ'),
    body: L(
      'Namflix follows these published methods, but it is a self-help app, not a clinician. Sleep restriction can make you sleepier during the day at first — don’t drive drowsy. If insomnia lasts, or you have a condition such as epilepsy, bipolar disorder or sleep apnoea, talk to a doctor before restricting sleep.',
      'يتبع نامفلكس هذه الطرق المنشورة، لكنه تطبيق للمساعدة الذاتية وليس طبيبا. قد يزيد تقييد النوم النعاس نهارا في البداية، فلا تقد وأنت ناعس. وإن استمر الأرق، أو كانت لديك حالة مثل الصرع أو الاضطراب ثنائي القطب أو انقطاع النفس أثناء النوم، فاستشر طبيبا قبل تقييد النوم.',
      'نامفلكس ماشي على الطرق المنشورة دي، بس هو تطبيق مساعدة ذاتية مش دكتور. تقييد النوم ممكن يخليك نعسان بالنهار في الأول، فمتسوقش وانت نعسان. ولو الأرق مكمل، أو عندك حاجة زي الصرع أو الاضطراب ثنائي القطب أو انقطاع النفس أثناء النوم، كلم دكتور قبل ما تقيد نومك.',
    ),
  },
];

/** Full citations, shown as written (not translated). */
export const SCIENCE_REFERENCES: string[] = [
  'Qaseem A, et al. Management of chronic insomnia disorder in adults: a clinical practice guideline from the American College of Physicians. Ann Intern Med. 2016;165(2):125–133.',
  'Edinger JD, et al. Behavioral and psychological treatments for chronic insomnia disorder in adults: an American Academy of Sleep Medicine clinical practice guideline. J Clin Sleep Med. 2021;17(2):255–262.',
  'Riemann D, et al. European guideline for the diagnosis and treatment of insomnia. J Sleep Res. 2017;26(6):675–700.',
  'Trauer JM, et al. Cognitive behavioral therapy for chronic insomnia: a systematic review and meta-analysis. Ann Intern Med. 2015;163(3):191–204.',
  'Spielman AJ, Saskin P, Thorpy MJ. Treatment of chronic insomnia by restriction of time in bed. Sleep. 1987;10(1):45–56.',
  'Bootzin RR. Stimulus control treatment for insomnia. Proc Am Psychol Assoc. 1972;7:395–396.',
];
