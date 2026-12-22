/** Settings row: four text sizes, each shown as an "A" at that size. */
import { View, Pressable, StyleSheet } from 'react-native';
import * as Haptics from '@/lib/haptics';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { TEXT_SCALES, setTextScale, useTextScale } from '@/lib/textScale';
import type { StringKey } from '@/lib/i18n';

const NAMES: Record<number, StringKey> = {
  0.9: 'textSizeSmall',
  1: 'textSizeDefault',
  1.15: 'textSizeLarge',
  1.3: 'textSizeLarger',
};
const SAMPLE_PX = 15;

export function TextSizeSetting() {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const scale = useTextScale();

  return (
    <View style={[styles.row, isRTL && styles.rowRTL]} accessibilityRole="radiogroup" accessibilityLabel={t('textSizeLabel')}>
      {TEXT_SCALES.map((s) => {
        const on = s === scale;
        return (
          <Pressable
            key={s}
            onPress={() => {
              if (on) return;
              Haptics.selectionAsync().catch(() => undefined);
              void setTextScale(s);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={t(NAMES[s])}
            style={({ pressed }) => [styles.chip, on && { borderColor: accent, backgroundColor: 'rgba(212,90,30,0.14)' }, pressed && styles.pressed]}
          >
            {/* Sample letter is drawn at the real size, not re-scaled. */}
            <Text allowFontScaling={false} style={[styles.sample, { fontSize: SAMPLE_PX * s / scale, lineHeight: (SAMPLE_PX * s * 1.4) / scale }, on && { color: accent }]}>
              {isRTL ? 'أ' : 'A'}
            </Text>
            <Text style={[styles.name, on && { color: accent }]} numberOfLines={1}>
              {t(NAMES[s])}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  rowRTL: { flexDirection: 'row-reverse' },
  chip: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    paddingVertical: 8,
  },
  sample: { color: '#F2C9A6', fontFamily: FONT.bold },
  name: { color: NightPalette.dimText, fontSize: 12, lineHeight: 17, marginTop: 2 },
  pressed: { opacity: 0.8 },
});
