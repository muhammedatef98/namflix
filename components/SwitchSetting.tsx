/** A Settings card with a title, a one-line explanation and an on/off switch. */
import { View, StyleSheet, Switch } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import * as Haptics from '@/lib/haptics';

type Props = {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (next: boolean) => void;
};

export function SwitchSetting({ title, subtitle, value, onChange }: Props) {
  const { isRTL } = useLocale();
  const { accent } = useTheme();

  const handleChange = (next: boolean) => {
    Haptics.selectionAsync().catch(() => undefined);
    onChange(next);
  };

  return (
    <View style={styles.card}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={styles.text}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{title}</Text>
          <Text style={[styles.sub, isRTL && styles.rtl]}>{subtitle}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={handleChange}
          trackColor={{ false: NightPalette.surface, true: accent }}
          thumbColor="#F2C9A6"
          accessibilityLabel={title}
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
    marginTop: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1 },
  title: { color: '#F2C9A6', fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 2 },
});
