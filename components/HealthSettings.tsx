/**
 * Settings card (Android only): write sleep + mindful minutes to Health
 * Connect. Hidden wherever no health store is available, which includes every
 * iPhone and iPad: the iOS build has no HealthKit. Write-only — Namflix never
 * reads health data.
 */
import { useEffect, useState } from 'react';
import { View, StyleSheet, Switch, Alert, type StyleProp, type TextStyle } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { isHealthAvailable, isHealthEnabled, setHealthEnabled } from '@/lib/health';

type Props = {
  /** The Settings screen's section-heading style, so the heading matches. */
  headingStyle?: StyleProp<TextStyle>;
};

export function HealthSettings({ headingStyle }: Props) {
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const [available, setAvailable] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void Promise.all([isHealthAvailable(), isHealthEnabled()]).then(([a, e]) => {
      if (!alive) return;
      setAvailable(a);
      setEnabled(a && e);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!available) return null;

  const onChange = async (on: boolean) => {
    setBusy(true);
    const next = await setHealthEnabled(on);
    setEnabled(next);
    setBusy(false);
    if (on && !next) Alert.alert(t('healthDeniedTitle'), t('healthDeniedBody'));
  };

  const title = t('healthTitleAndroid');

  return (
    <>
    <Text style={[headingStyle, isRTL && styles.rtl]} accessibilityRole="header">
      {t('healthSectionAndroid')}
    </Text>
    <View style={styles.card}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={styles.text}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{title}</Text>
          <Text style={[styles.sub, isRTL && styles.rtl]}>{t('healthSub')}</Text>
        </View>
        <Switch
          value={enabled}
          disabled={busy}
          accessibilityLabel={title}
          onValueChange={onChange}
          trackColor={{ false: NightPalette.surface, true: accent }}
          thumbColor="#F2C9A6"
        />
      </View>
    </View>
    </>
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
