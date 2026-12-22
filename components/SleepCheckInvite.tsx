/** Home invite to the one-minute sleep check, shown until it has been taken once. */
import { useReportVisibility } from '@/hooks/useReportVisibility';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AppText';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, SPACE } from '@/constants/theme';
import { Chevron } from '@/components/Chevron';
import { loadResults } from '@/lib/sleepCheck';

export function SleepCheckInvite({ onVisibilityChange }: { onVisibilityChange?: (visible: boolean) => void } = {}) {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const router = useRouter();
  const [show, setShow] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadResults().then((r) => alive && setShow(r.length === 0));
      return () => {
        alive = false;
      };
    }, []),
  );

  useReportVisibility(show, onVisibilityChange);
  if (!show) return null;
  return (
    <Pressable
      onPress={() => router.push('/sleepcheck')}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, { borderColor: accent }, isRTL && styles.rowRTL, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={[styles.title, isRTL && styles.rtl]}>{t('checkHomeTitle')}</Text>
        <Text style={[styles.sub, isRTL && styles.rtl]}>{t('checkHomeSub')}</Text>
      </View>
      <Chevron color={accent} isRTL={isRTL} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: 'rgba(74,26,10,0.45)',
    padding: 16,
    marginTop: SPACE.cardGap,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  pressed: { opacity: 0.75 },
  text: { flex: 1 },
  title: { color: '#F2C9A6', fontSize: 15.5, fontFamily: FONT.medium, lineHeight: 23 },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 3 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
});
