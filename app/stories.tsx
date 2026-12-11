import { useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { SoundscapeCard } from '@/components/SoundscapeCard';
import { NightPalette, FONT } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import { STORIES, storyById } from '@/lib/stories';
import { useRecordTool } from '@/hooks/useRecordTool';

const SIZES = [17, 20, 23, 26] as const;
const DEFAULT_SIZE = 1;

/**
 * Read-along sleep stories. A list, then a calm reader: large warm text, no
 * chrome but a back control and a text-size toggle, nothing that blinks.
 */
export default function StoriesScreen() {
  useRecordTool('stories');
  const { t, tc, lang, isRTL } = useLocale();
  const { accent } = useTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  const [size, setSize] = useState<number>(DEFAULT_SIZE);

  const story = openId ? storyById(openId) : undefined;
  const num = (n: number) => (lang === 'ar' ? arabicDigits(n) : String(n));
  const fontSize = SIZES[size];

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField opacity={story ? 0.25 : 0.5} />
      <SafeAreaView style={styles.fill}>
        <View style={[styles.bar, isRTL && styles.rowRTL]}>
          <BackButton onPress={story ? () => setOpenId(null) : undefined} />
          {story && (
            <Pressable
              onPress={() => setSize((s) => (s + 1) % SIZES.length)}
              accessibilityRole="button"
              accessibilityLabel={t('storyTextSize')}
              hitSlop={10}
              style={({ pressed }) => [styles.sizeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.sizeSmall}>A</Text>
              <Text style={styles.sizeLarge}>A</Text>
            </Pressable>
          )}
        </View>

        {!story && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <Text style={[styles.title, isRTL && styles.rtl]}>{t('storiesTitle')}</Text>
            <Text style={[styles.sub, isRTL && styles.rtl]}>{t('storiesSub')}</Text>
            {STORIES.map((s) => (
              <SoundscapeCard
                key={s.id}
                title={tc(s.title)}
                subtitle={`${tc(s.teaser)}  ·  ${num(s.minutes)} ${t('storyMinutes')}`}
                onPress={() => setOpenId(s.id)}
              />
            ))}
          </ScrollView>
        )}

        {story && (
          <Animated.ScrollView
            key={story.id}
            entering={FadeIn.duration(700)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.reader}
          >
            <Text style={[styles.storyTitle, { color: accent }, isRTL && styles.rtl]}>{tc(story.title)}</Text>
            {story.paragraphs.map((p, i) => (
              <Text
                key={i}
                style={[styles.para, { fontSize, lineHeight: Math.round(fontSize * 1.85) }, isRTL && styles.rtl]}
              >
                {tc(p)}
              </Text>
            ))}
            <Text style={[styles.end, { color: accent }]}>· · ·</Text>
          </Animated.ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 20, paddingLeft: 0 },
  sizeBtn: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(36,17,9,0.7)',
    marginHorizontal: 20,
  },
  sizeSmall: { color: NightPalette.textPrimary, fontSize: 13, fontFamily: FONT.bold, lineHeight: 16 },
  sizeLarge: { color: NightPalette.textPrimary, fontSize: 19, fontFamily: FONT.bold, lineHeight: 22 },
  pressed: { opacity: 0.7 },
  content: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32 },
  title: { fontSize: 26, fontFamily: FONT.light, color: NightPalette.textPrimary, lineHeight: 36 },
  sub: { fontSize: 15, color: NightPalette.dimText, marginTop: 6, marginBottom: 18, lineHeight: 24 },
  reader: { paddingHorizontal: 28, paddingTop: 12, paddingBottom: 80 },
  storyTitle: { fontSize: 24, fontFamily: FONT.bold, lineHeight: 36, marginBottom: 24 },
  para: { color: NightPalette.textPrimary, fontFamily: FONT.regular, marginBottom: 22, opacity: 0.92 },
  end: { textAlign: 'center', fontSize: 18, letterSpacing: 6, marginTop: 12, opacity: 0.6 },
});
