import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { NightPalette, FONT, KICKER_TRACKING } from '@/constants/theme';

type Props = {
  kicker: string;
  value: string;
  accent: string;
  isRTL: boolean;
  children?: ReactNode;
};

/** The glowing answer card used by the planning tools (caffeine, bath). */
export function ResultCard({ kicker, value, accent, isRTL, children }: Props) {
  return (
    <View style={[styles.card, { borderColor: accent, shadowColor: accent }]}>
      <Text style={[styles.kicker, !isRTL && KICKER_TRACKING]}>{kicker}</Text>
      <Text
        style={[styles.value, { color: accent }]}
        accessibilityLiveRegion="polite"
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {value}
      </Text>
      {children ? <View style={styles.rule} /> : null}
      {children}
    </View>
  );
}

export const resultCardText = StyleSheet.create({
  why: { fontSize: 13, lineHeight: 22, color: '#E0B896', alignSelf: 'stretch' },
});

const styles = StyleSheet.create({
  card: {
    marginTop: 26,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: 'rgba(74,26,10,0.55)',
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  kicker: { fontSize: 12, fontFamily: FONT.bold, color: NightPalette.dimText },
  value: { fontSize: 44, lineHeight: 60, fontFamily: FONT.black, marginTop: 6 },
  rule: { alignSelf: 'stretch', height: 1, backgroundColor: 'rgba(140,42,18,0.4)', marginVertical: 16 },
});
