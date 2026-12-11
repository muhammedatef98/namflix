/** Settings card: turn the anonymous usage counts on or off. */
import { useEffect, useState } from 'react';
import { View, StyleSheet, Switch } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { isAnalyticsEnabled, setAnalyticsEnabled } from '@/lib/analytics';

export function AnalyticsSettings() {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    void isAnalyticsEnabled().then(setEnabled);
  }, []);

  const onChange = (next: boolean) => {
    setEnabled(next);
    void setAnalyticsEnabled(next);
  };

  return (
    <View style={styles.card}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={styles.text}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('analyticsTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.rtl]}>{t('analyticsSub')}</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onChange}
          trackColor={{ false: NightPalette.surface, true: accent }}
          thumbColor="#F2C9A6"
          accessibilityLabel={t('analyticsTitle')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.45)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1 },
  title: { color: '#F2C9A6', fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 2 },
});
