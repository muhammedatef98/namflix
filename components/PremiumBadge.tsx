import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import Svg, { Path, Rect } from 'react-native-svg';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette, FONT } from '@/constants/theme';

/**
 * Gold for paid content only. Free items keep the orange accent, so a glance
 * tells the two apart — the badge says "Premium" in words, not just a padlock.
 */
export const PREMIUM_GOLD = '#E0A84A';

/** A small gold pill: padlock + "Premium" / "بريميوم". */
export function PremiumBadge({ compact = false }: { compact?: boolean }) {
  const { t, isRTL } = useLocale();
  const size = compact ? 10 : 11;

  return (
    <View
      style={[styles.pill, compact && styles.pillCompact, isRTL && styles.rowRTL]}
      accessible
      accessibilityLabel={t('premiumBadge')}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M7 10 V7 a5 5 0 0 1 10 0 V10" stroke={NightPalette.voidBlack} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <Rect x="5" y="10" width="14" height="10" rx="2.5" fill={NightPalette.voidBlack} />
      </Svg>
      <Text style={[styles.label, compact && styles.labelCompact]} maxFontSizeMultiplier={1.2} numberOfLines={1}>
        {t('premiumBadge')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    backgroundColor: PREMIUM_GOLD,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  pillCompact: { paddingHorizontal: 7, paddingVertical: 2, gap: 4 },
  rowRTL: { flexDirection: 'row-reverse' },
  label: { color: NightPalette.voidBlack, fontSize: 11, lineHeight: 16, fontFamily: FONT.bold },
  labelCompact: { fontSize: 10, lineHeight: 14 },
});
