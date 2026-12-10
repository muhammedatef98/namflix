import { Text, View, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/LocaleContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT } from '@/constants/theme';
import type { Localized } from '@/lib/i18n';
import { PRIVACY_POLICY_URL } from '@/lib/links';

// The full policy, shown in the user's app language. Content mirrors the
// hosted page (PRIVACY_POLICY_URL, source in legal-site/privacy) that the
// store consoles link to — keep the two in sync.
const UPDATED: Localized = { en: 'Last updated: 10 December 2026', ar: 'آخر تحديث: ١٠ ديسمبر ٢٠٢٦' };
const READ_ONLINE: Localized = { en: 'Read it online', ar: 'اقرأها على الويب' };
const INTRO: Localized = {
  en: 'Namflix is a sleep-support app. We collect as little as possible.',
  ar: 'نامفلكس تطبيق للمساعدة على النوم، ونجمع أقلّ قدر ممكن من البيانات.',
};

const SECTIONS: { title: Localized; body: Localized }[] = [
  {
    title: { en: 'What we collect', ar: 'ما الذي نجمعه؟' },
    body: {
      en: 'Nothing that identifies you. Namflix has no accounts, no sign-in and no email address to give us. Everything you do here — preferences, favourite sounds, your answers to the first-run questions, your bedtime, your 14-night program progress and your sleep diary — is stored only on your device.',
      ar: 'لا شيء يعرّف بك. نامفلكس بلا حسابات ولا تسجيل دخول ولا بريد إلكتروني تعطينا إياه. كل ما تفعله هنا — التفضيلات، والأصوات المفضّلة، وإجاباتك عن أسئلة البداية، وموعد نومك، وتقدّمك في برنامج الأربع عشرة ليلة، وسجلّ نومك — محفوظ على جهازك وحده.',
    },
  },
  {
    title: { en: 'Anonymous usage counts (you can turn them off)', ar: 'إحصاءات استخدام مجهولة (يمكنك إيقافها)' },
    body: {
      en: 'To learn where people stop so we can improve the app, Namflix sends anonymous counts through PostHog (servers in the United States; IP addresses are not stored): opening the app, finishing the first-run questions, finishing the sleep check (the band only), finishing a program night (its number only), logging a night in the diary (that it happened, not what it says), and opening the paywall or buying. They are tied to a random identifier created on your device, not to your name or email. We never send your answers, your diary or any health data, never record the screen, and never use them for ads or to track you across apps. Turn them off any time in Settings → "Share anonymous usage".',
      ar: 'لنعرف أين يتوقّف الناس فنحسّن التطبيق، يرسل نامفلكس أعدادًا مجهولة الهوية عبر PostHog (خوادم في الولايات المتحدة، ولا يُحفظ عنوان IP): فتح التطبيق، وإنهاء أسئلة البداية، وإنهاء اختبار النوم (الفئة فقط)، وإنهاء ليلة من البرنامج (رقمها فقط)، وتسجيل ليلة في المذكرات (حدوثه فقط، دون محتواه)، وفتح صفحة الاشتراك والشراء. ترتبط بمعرّف عشوائي يُنشأ على جهازك، لا باسمك ولا ببريدك. لا نرسل إجاباتك ولا مذكراتك ولا أي بيانات صحية، ولا نسجّل الشاشة، ولا نستخدمها للإعلانات أو لتتبّعك عبر التطبيقات. يمكنك إيقافها في أي وقت من الإعدادات ← «مشاركة استخدام مجهول الهوية».',
    },
  },
  {
    title: { en: 'What we do NOT collect', ar: 'ما الذي لا نجمعه' },
    body: {
      en: 'No ads, no ad networks, and no advertising identifiers. No ad trackers, no location, no contacts, and no selling of data to third parties — ever.',
      ar: 'لا إعلانات، ولا شبكات إعلانية، ولا معرّفات إعلانية. ولا أدوات تتبّع إعلاني، ولا موقع، ولا جهات اتصال، ولا بيع للبيانات لأطراف ثالثة — أبدًا.',
    },
  },
  {
    title: { en: 'Apple Health and Health Connect (optional)', ar: 'Apple Health وHealth Connect (اختياري)' },
    body: {
      en: 'If you allow it, Namflix writes to Apple Health on iPhone or Health Connect on Android: your sleep duration as you logged it in the sleep diary, and the minutes you spent in breathing and relaxation exercises. Namflix only writes and never reads health data. This happens on your device; the data never reaches us or any server and is never used for advertising. You can withdraw access at any time in the Health or Health Connect settings.',
      ar: 'إذا سمحتَ بذلك، يكتب نامفلكس إلى تطبيق «الصحة» على iPhone أو إلى Health Connect على Android: مدّة نومك كما سجّلتها في مذكّرة النوم، والدقائق التي قضيتها في تمارين التنفّس والاسترخاء. نامفلكس يكتب فقط ولا يقرأ أي بيانات صحية. تتمّ الكتابة على جهازك مباشرة، ولا تصل إلينا ولا إلى أي خادم، ولا تُستخدم لأي إعلان. يمكنك سحب الإذن في أي وقت من إعدادات «الصحة» أو Health Connect.',
    },
  },
  {
    title: { en: 'Notifications', ar: 'الإشعارات' },
    body: {
      en: 'Bedtime and morning reminders are local notifications scheduled by your own device. We use no push service and keep no identifier to send them.',
      ar: 'تذكيرات موعد النوم وتسجيل الصباح إشعارات محلية يجدولها جهازك نفسه. لا نستخدم إشعارات عبر الإنترنت ولا نحتفظ بأي معرّف لإرسالها.',
    },
  },
  {
    title: { en: 'Where data lives', ar: 'أين تُحفظ البيانات؟' },
    body: {
      en: 'On your phone. We hold no account and no personal data on any server. The sound library is streamed from our provider Supabase (EU region, London), which serves audio files — it receives no personal data from you. The exceptions are the anonymous usage counts above and the purchase record below.',
      ar: 'على هاتفك. لا نحتفظ بحساب لك ولا ببيانات شخصية على أي خادم. مكتبة الأصوات تُبثّ من مزوّدنا Supabase (منطقة الاتحاد الأوروبي — لندن)، وهو يقدّم ملفات صوتية فقط ولا يستقبل منك أي بيانات شخصية. والاستثناءان هما إحصاءات الاستخدام المجهولة أعلاه وسجلّ الشراء الموضّح أدناه.',
    },
  },
  {
    title: { en: 'Deleting your data', ar: 'حذف بياناتك' },
    body: {
      en: 'Because everything lives on your device, deleting the app deletes all of it. Anything written to Health or Health Connect belongs to you and can be deleted there.',
      ar: 'بما أنّ كل شيء على جهازك، فحذف التطبيق يحذفه بالكامل. وما كُتب في «الصحة» أو Health Connect تملكه أنت وتحذفه من هناك.',
    },
  },
  {
    title: { en: 'Purchases', ar: 'المشتريات' },
    body: {
      en: 'Subscriptions are processed by Apple or Google, never by us, and we never see your payment details. To unlock premium we use RevenueCat, which keeps a record of the purchase itself — which plan, and whether it is still active — against a random identifier created on your device. It never receives your name, your email or any way to contact you, because we never ask you for those. This record and the anonymous usage counts are all that exists of yours off your device; the record is what makes "Restore purchases" work.',
      ar: 'الاشتراكات تعالجها Apple أو Google لا نحن، ولا نرى بيانات الدفع إطلاقًا. ولفتح المزايا المدفوعة نستخدم RevenueCat، وهو يحتفظ بسجلّ عملية الشراء نفسها — أي باقة، وهل ما زالت فعّالة — مرتبطًا بمعرّف عشوائي يُنشأ على جهازك. ولا يصله اسمك ولا بريدك الإلكتروني ولا أي وسيلة للتواصل معك، لأننا لا نطلب منك شيئًا من ذلك أصلًا. وهذا السجلّ، مع إحصاءات الاستخدام المجهولة، هو كل ما يخصّك خارج جهازك، والسجلّ هو ما يجعل زرّ «استرجاع المشتريات» يعمل.',
    },
  },
  {
    title: { en: 'Not medical advice', ar: 'ليس نصيحة طبية' },
    body: {
      en: 'Namflix offers educational, evidence-informed content and is not a medical device or medical advice. Persistent insomnia warrants clinician-guided care.',
      ar: 'يقدّم نامفلكس محتوى تعليميًّا قائمًا على الأدلة، وليس جهازًا طبيًّا أو نصيحة طبية. الأرق المستمر يستدعي رعاية مختصّة.',
    },
  },
  {
    title: { en: 'Contact & support', ar: 'التواصل والدعم' },
    body: {
      en: 'Questions or help: Namflix.sleep@gmail.com',
      ar: 'للأسئلة أو المساعدة: Namflix.sleep@gmail.com',
    },
  },
];

export default function PrivacyScreen() {
  const { t, tc, isRTL } = useLocale();

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <BackButton />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('privacyLink')}</Text>
          <Text style={[styles.updated, isRTL && styles.textRTL]}>{tc(UPDATED)}</Text>
          <Text style={[styles.body, isRTL && styles.textRTL]}>{tc(INTRO)}</Text>

          {SECTIONS.map((s, i) => (
            <View key={i}>
              <Text style={[styles.heading, isRTL && styles.textRTL]}>{tc(s.title)}</Text>
              <Text style={[styles.body, isRTL && styles.textRTL]}>{tc(s.body)}</Text>
            </View>
          ))}

          <Pressable
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => undefined)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.link, isRTL && styles.textRTL]}>{tc(READ_ONLINE)}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 28, paddingTop: 14, paddingBottom: 40 },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  updated: { fontSize: 12, color: NightPalette.dimText, marginTop: 4, marginBottom: 14, lineHeight: 18 },
  heading: {
    fontSize: 16,
    fontFamily: FONT.bold,
    color: NightPalette.amber,
    marginTop: 22,
    marginBottom: 6,
    lineHeight: 24,
  },
  body: { fontSize: 14, lineHeight: 24, color: '#E0B896' },
  linkBtn: { marginTop: 26, paddingVertical: 8 },
  link: { fontSize: 14, color: NightPalette.amber, textDecorationLine: 'underline', lineHeight: 22 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
