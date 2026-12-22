/** The title and one-line intro at the top of each main tab, so all match. */
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';

export function TabHeader({ title, subtitle }: { title: string; subtitle: string }) {
  const { isRTL } = useLocale();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, isRTL && styles.rtl]} accessibilityRole="header">
        {title}
      </Text>
      <Text style={[styles.sub, isRTL && styles.rtl]}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8, marginBottom: 4 },
  title: { fontSize: 28, lineHeight: 40, fontFamily: FONT.bold, color: '#F2C9A6' },
  sub: { fontSize: 15, lineHeight: 24, color: NightPalette.dimText, marginTop: 4 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
});
