/** Settings: screen warmth and the comfort colour. Moved here from Home. */
import { View, Pressable, StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import Slider from '@react-native-community/slider';
import { Text } from '@/components/AppText';
import { useTheme, THEMES } from '@/contexts/ThemeContext';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT, SPACE } from '@/constants/theme';

export function AppearanceSettings({ headingStyle }: { headingStyle?: StyleProp<TextStyle> }) {
  const { intensity, setIntensity, accent, theme, setThemeId } = useTheme();
  const { t, tc, isRTL } = useLocale();

  return (
    <View>
      <Text style={[headingStyle, isRTL && styles.rtl]}>{t('appearanceSection')}</Text>
      <Text style={[styles.label, isRTL && styles.rtl]}>{t('screenWarmth')}</Text>
      <Slider
        value={intensity}
        onValueChange={setIntensity}
        minimumTrackTintColor={accent}
        maximumTrackTintColor={NightPalette.surface}
        thumbTintColor={accent}
        accessibilityLabel={t('screenWarmth')}
      />
      <Text style={[styles.label, styles.themeHeading, isRTL && styles.rtl]}>{t('themeColour')}</Text>
      <View style={[styles.themeRow, isRTL && styles.rowRTL]}>
        {THEMES.map((th) => {
          const on = th.id === theme.id;
          return (
            <Pressable
              key={th.id}
              onPress={() => setThemeId(th.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[styles.themeChip, on && styles.themeChipOn, isRTL && styles.rowRTL]}
            >
              <View style={[styles.themeDot, { backgroundColor: th.accent }]} />
              <Text style={[styles.themeLabel, on && styles.themeLabelOn]}>{tc(th.label)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },
  label: { fontSize: 14, color: NightPalette.dimText, marginTop: 12, marginBottom: 8, lineHeight: 22 },
  themeHeading: { marginTop: 18 },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  themeChip: {
    minHeight: SPACE.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  themeChipOn: { borderColor: NightPalette.amber, backgroundColor: 'rgba(74,26,10,0.6)' },
  themeDot: { width: 16, height: 16, borderRadius: 8 },
  themeLabel: { color: NightPalette.dimText, fontSize: 14, lineHeight: 20 },
  themeLabelOn: { color: '#F2C9A6', fontFamily: FONT.medium },
});
