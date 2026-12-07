/**
 * Read-along sleep stories — original, deliberately uneventful prose in calm
 * Modern Standard Arabic (and English). Nothing happens on purpose: no
 * conflict, no suspense, no question left open, so attention has nothing to
 * grip and drifts toward sleep (the same mechanism as "Boring on Purpose").
 *
 * Text only for now; narrated audio can be attached later via `audioTrackId`.
 */

import type { Localized } from '@/lib/i18n';

export interface Story {
  id: string;
  title: Localized;
  teaser: Localized;
  minutes: number;
  paragraphs: Localized[];
  /** Optional narrated version in the media library. */
  audioTrackId?: string;
}

const L = (en: string, ar: string): Localized => ({ en, ar });

export const STORIES: Story[] = [
  {
    id: 'lighthouse',
    title: L('The Lighthouse Keeper’s Evening', 'مساء حارس المنارة'),
    teaser: L('A slow evening of small, ordinary tasks by the sea.', 'مساء هادئ من أعمال صغيرة عادية على شاطئ البحر.'),
    minutes: 5,
    paragraphs: [
      L(
        'The lighthouse stood at the end of a long, quiet road, where the land grew thin and the sea grew wide. Each evening, as the light in the sky began to soften, the keeper climbed the stairs at an unhurried pace.',
        'كانت المنارة تقف في آخر طريق طويل هادئ، حيث تضيق اليابسة ويتّسع البحر. وفي كل مساء، حين يبدأ ضوء السماء في الخفوت، كان الحارس يصعد الدرج بخطى متمهّلة.',
      ),
      L(
        'There were one hundred and twelve steps. He did not count them anymore. His hand rested on the cool iron rail, and his feet knew the way: one step, then the next, then the next, each the same as the one before.',
        'كان الدرج مئة واثنتي عشرة درجة، ولم يعد يعدّها. كانت يده تستند إلى الدرابزين الحديدي البارد، وقدماه تعرفان الطريق: درجة، ثم التي تليها، ثم التي تليها، كلٌّ منها مثل سابقتها.',
      ),
      L(
        'At the top, he wiped the great glass lens with a soft cloth, in slow circles, the way he had done for many years. The cloth was old and faded, and it made a quiet, whispering sound against the glass.',
        'وفي الأعلى، كان يمسح العدسة الزجاجية الكبيرة بقطعة قماش ناعمة، في دوائر بطيئة، كما اعتاد منذ سنين طويلة. كانت القطعة قديمة باهتة اللون، تُصدر على الزجاج صوتًا خافتًا كالهمس.',
      ),
      L(
        'Outside, the sea moved the way it always moved. The waves came in, and the waves went out. There was no hurry in them. They had been doing this long before the lighthouse, and they would go on long after.',
        'وفي الخارج كان البحر يتحرّك كما يتحرّك دائمًا؛ تأتي الأمواج ثم تعود. لا عجلة فيها. كانت تفعل ذلك قبل المنارة بزمن طويل، وستبقى تفعله بعدها بزمن أطول.',
      ),
      L(
        'He lit the lamp, and the beam began its slow turn across the water: out over the sea, along the empty shore, past the dark fields, and back again. Around, and around, and around.',
        'أشعل المصباح، فبدأ الشعاع دورانه البطيء فوق الماء: يمتدّ نحو البحر، ثم على الشاطئ الخالي، ثم يمرّ بالحقول المعتمة، ثم يعود. يدور، ويدور، ويدور.',
      ),
      L(
        'Then he went down to the small kitchen and put the kettle on. While the water warmed, he set out one cup, one spoon, and a small dish of dates. He sat by the window and waited, and he did not mind the waiting.',
        'ثم نزل إلى المطبخ الصغير ووضع الإبريق على النار. وبينما كان الماء يدفأ، وضع كوبًا واحدًا، وملعقة واحدة، وصحنًا صغيرًا فيه تمر. وجلس قرب النافذة ينتظر، ولم يكن الانتظار يضايقه.',
      ),
      L(
        'The tea was warm in his hands. Through the window, the beam passed by again, softly, the way it would pass all night. There was nothing more to do. The lamp would keep turning. The sea would keep moving. And the evening would go on, quietly, without him.',
        'كان الشاي دافئًا بين يديه. ومن النافذة مرّ الشعاع مرة أخرى، برفق، كما سيمرّ طوال الليل. لم يبقَ شيء يفعله. سيظلّ المصباح يدور، وسيظلّ البحر يتحرّك، وسيمضي المساء هادئًا من دونه.',
      ),
    ],
  },
  {
    id: 'library',
    title: L('Sorting the Old Library', 'ترتيب المكتبة القديمة'),
    teaser: L('An afternoon of dusting shelves and putting books in order.', 'عصرٌ من نفض الغبار عن الرفوف وترتيب الكتب.'),
    minutes: 5,
    paragraphs: [
      L(
        'The library was small and very old, and on this afternoon it was empty except for the soft light coming through the tall windows. The light fell in long, pale squares across the wooden floor.',
        'كانت المكتبة صغيرة قديمة جدًّا، وفي ذلك العصر كانت خالية إلا من الضوء الناعم المتسلّل من النوافذ العالية. كان الضوء يسقط مربّعاتٍ طويلة شاحبة على الأرض الخشبية.',
      ),
      L(
        'There was one shelf to sort today. Only one. The librarian took down the first book, looked at its spine, and read the name printed there. Then she set it on the table, gently, and took down the next.',
        'كان هناك رفّ واحد يحتاج إلى ترتيب اليوم، رفّ واحد فقط. أنزلت أمينة المكتبة الكتاب الأول، ونظرت إلى كعبه، وقرأت الاسم المطبوع عليه، ثم وضعته على الطاولة برفق، وأنزلت الكتاب الذي يليه.',
      ),
      L(
        'Some books were tall and some were short. Some had covers of brown leather, and some had covers of faded blue cloth. She did not open them. She only looked at the names, one by one, and placed them in their rows.',
        'كان بعض الكتب طويلًا وبعضها قصيرًا، وبعضها بأغلفة من جلد بنّي، وبعضها بأغلفة من قماش أزرق باهت. لم تكن تفتحها؛ كانت تنظر إلى الأسماء فحسب، واحدًا بعد واحد، وتضعها في صفوفها.',
      ),
      L(
        'With a soft brush, she swept the dust from the empty shelf. The dust rose a little into the light, drifted for a moment, and settled again somewhere she could not see. It did not matter where.',
        'وبفرشاة ناعمة مسحت الغبار عن الرفّ الفارغ. ارتفع الغبار قليلًا في الضوء، وطفا لحظة، ثم استقرّ في مكان ما لم تره. ولم يكن مهمًّا أين استقرّ.',
      ),
      L(
        'Then the books went back, in order now. A, and then B, and then C. The rows grew longer. The spines lined up, neat and even, like a quiet street of closed doors.',
        'ثم عادت الكتب إلى أماكنها، مرتّبة هذه المرة: حرف الألف، ثم الباء، ثم التاء. طالت الصفوف، واصطفّت الكعوب مستويةً منتظمة، كشارع هادئ أبوابه مغلقة.',
      ),
      L(
        'Outside, the afternoon was turning slowly toward evening. The squares of light on the floor stretched longer and grew softer, until they were hardly there at all.',
        'وفي الخارج كان العصر يميل ببطء نحو المساء. امتدّت مربّعات الضوء على الأرض وازدادت نعومة، حتى كادت تختفي.',
      ),
      L(
        'The shelf was finished. The librarian rested her hands on the table and looked at the even rows for a while, not thinking about anything in particular. Then she turned off the small lamp, and the library settled into the dark, the way it did every night, and waited, patiently, for nothing at all.',
        'اكتمل الرفّ. أراحت أمينة المكتبة يديها على الطاولة، ونظرت إلى الصفوف المستوية بعض الوقت، دون أن تفكّر في شيء بعينه. ثم أطفأت المصباح الصغير، فسكنت المكتبة في العتمة كما تسكن كل ليلة، وانتظرت بصبر، لا شيئًا على الإطلاق.',
      ),
    ],
  },
  {
    id: 'train',
    title: L('The Slow Night Train', 'قطار الليل البطيء'),
    teaser: L('A long, quiet journey through sleeping countryside.', 'رحلة طويلة هادئة عبر ريفٍ نائم.'),
    minutes: 6,
    paragraphs: [
      L(
        'The night train left the station a little after ten. It was not a fast train. It had never been a fast train. It moved at its own steady pace, and the passengers who chose it did not mind.',
        'غادر قطار الليل المحطة بعد العاشرة بقليل. لم يكن قطارًا سريعًا، ولم يكن سريعًا في أي يوم. كان يمضي بإيقاعه الثابت، ولم يكن الركّاب الذين اختاروه يمانعون ذلك.',
      ),
      L(
        'In the small compartment, the lights were low and warm. There was a narrow bed with a heavy blanket, a folded towel, and a little window with its curtain half drawn.',
        'في المقصورة الصغيرة كانت الأضواء خافتة دافئة. وكان فيها سرير ضيّق عليه غطاء ثقيل، ومنشفة مطويّة، ونافذة صغيرة أُسدلت ستارتها إلى منتصفها.',
      ),
      L(
        'The wheels found their rhythm on the rails: a soft knock, and then another, and then another, always the same. It was the kind of sound you stop hearing after a while, the way you stop hearing your own breathing.',
        'وجدت العجلات إيقاعها على القضبان: طرقة خفيفة، ثم أخرى، ثم أخرى، دائمًا على النحو نفسه. كان من تلك الأصوات التي تكفّ عن سماعها بعد حين، كما تكفّ عن سماع أنفاسك.',
      ),
      L(
        'Outside, the countryside passed by in the dark. A field. Then another field. A line of trees, black against a sky that was only a little less black. Now and then, far away, a single yellow window, and then that, too, slipped behind.',
        'وفي الخارج كان الريف يمرّ في العتمة: حقل، ثم حقل آخر، ثم صفّ من الأشجار داكن على سماءٍ أقلّ منه عتمة بقليل. وبين حين وآخر نافذة صفراء وحيدة في البعيد، ثم تتوارى هي أيضًا خلفه.',
      ),
      L(
        'The train passed through small stations without stopping. Each one was the same: a short platform, a lamp, a bench where no one sat. The light slid across the compartment ceiling and was gone.',
        'وكان القطار يعبر محطات صغيرة دون أن يتوقّف. كانت كلّها متشابهة: رصيف قصير، ومصباح، ومقعد لا يجلس عليه أحد. ينزلق الضوء على سقف المقصورة ثم يختفي.',
      ),
      L(
        'There was nowhere to be until morning. The ticket was in a pocket, the bag was under the bed, and the train knew the way. Nothing needed to be decided. Nothing needed to be remembered.',
        'لم يكن هناك مكان ينبغي الوصول إليه قبل الصباح. كانت التذكرة في الجيب، والحقيبة تحت السرير، والقطار يعرف الطريق. لا شيء يحتاج إلى قرار، ولا شيء يحتاج إلى تذكّر.',
      ),
      L(
        'The blanket was heavy and warm. The wheels kept their slow, even knock. The fields kept passing, one after another, in the dark. And the night train went on through the quiet country, steady and patient, all the way until morning.',
        'كان الغطاء ثقيلًا دافئًا، والعجلات تواصل طرقها البطيء المنتظم، والحقول تواصل مرورها واحدًا بعد آخر في العتمة. ومضى قطار الليل عبر الريف الساكن، ثابتًا صبورًا، حتى الصباح.',
      ),
    ],
  },
];

export function storyById(id: string): Story | undefined {
  return STORIES.find((s) => s.id === id);
}
