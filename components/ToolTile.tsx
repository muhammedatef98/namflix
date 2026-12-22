/**
 * A compact tool tile for the Tools tab: the tool's own icon (or its kind's), a
 * title, two lines of description, and the premium badge when locked.
 * Two of these sit side by side.
 */
import { View, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { PremiumBadge } from '@/components/PremiumBadge';
import { NightPalette, FONT } from '@/constants/theme';

import { toolIcon } from '@/components/toolIcons';
import type { ToolKind } from '@/lib/toolCatalog';

export type { ToolKind };

type Props = {
  /** The tool's route — picks its own icon. */
  route: string;
  kind: ToolKind;
  title: string;
  subtitle: string;
  locked?: boolean;
  onPress: () => void;
};

function KindIcon({ kind, color }: { kind: ToolKind; color: string }) {
  const stroke = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, fill: 'none' };
  switch (kind) {
    case 'journey': // crescent moon
      return <Path d="M19 14.5 A 8 8 0 1 1 9.5 5 A 6.5 6.5 0 0 0 19 14.5 Z" fill={color} />;
    case 'habit': // clock
      return (
        <>
          <Circle cx={12} cy={12} r={8} {...stroke} />
          <Path d="M12 7.5V12l3 2" {...stroke} />
        </>
      );
    case 'mind': // a thought settling into a line
      return <Path d="M4 9c2.5-3 5.5-3 8 0s5.5 3 8 0M4 15h16" {...stroke} />;
    case 'body': // slow breath wave
      return <Path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" {...stroke} />;
  }
}

export function ToolTile({ route, kind, title, subtitle, locked, onPress }: Props) {
  const { isRTL } = useLocale();
  const { accent } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={[styles.top, isRTL && styles.rowRTL]}>
        <View style={styles.iconWrap}>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            {toolIcon(route, accent) ?? <KindIcon kind={kind} color={accent} />}
          </Svg>
        </View>
        {locked && <PremiumBadge compact />}
      </View>
      <Text style={[styles.title, isRTL && styles.textRTL]} numberOfLines={2}>
        {title}
      </Text>
      <Text style={[styles.sub, isRTL && styles.textRTL]} numberOfLines={2}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '48%',
    minHeight: 136,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.3)',
    backgroundColor: 'rgba(36,17,9,0.55)',
    padding: 14,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  rowRTL: { flexDirection: 'row-reverse' },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74,26,10,0.6)',
  },
  title: { color: '#F2C9A6', fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  sub: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20, marginTop: 4 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
});
