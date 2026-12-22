import { useRef } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import * as Haptics from '@/lib/haptics';
import { NightPalette, FONT } from '@/constants/theme';

export interface ChipOption<T> {
  value: T;
  label: string;
}

type Props<T> = {
  options: readonly ChipOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  accent: string;
  isRTL: boolean;
  label?: string; // accessible group name
  /**
   * 'segmented' keeps every option on one row at equal width (for scales).
   * 'scroll' keeps them on one row that scrolls sideways (for filters).
   */
  variant?: 'wrap' | 'segmented' | 'scroll';
};

/** A wrap-row of single-select pills — the app's standard picker. */
export function ChipRow<T extends string | number | boolean>({
  options,
  selected,
  onSelect,
  accent,
  isRTL,
  label,
  variant = 'wrap',
}: Props<T>) {
  const seg = variant === 'segmented';
  const scroll = variant === 'scroll';
  const scrollRef = useRef<ScrollView>(null);
  const chips = (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.row, (seg || scroll) && styles.rowSeg, isRTL && styles.rowRTL]}
    >
      {options.map((o) => {
        const on = o.value === selected;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onSelect(o.value);
            }}
            style={({ pressed }) => [
              styles.chip,
              seg && styles.chipSeg,
              on && { backgroundColor: accent, borderColor: accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.text, seg && styles.textSeg, on && styles.textOn]} numberOfLines={seg ? 2 : undefined}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
  if (!scroll) return chips;
  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.scrollContent}
      // Right-to-left: start at the right edge, where the first option is.
      onContentSizeChange={() => {
        if (isRTL) scrollRef.current?.scrollToEnd({ animated: false });
      }}
    >
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowSeg: { flexWrap: 'nowrap', gap: 6 },
  rowRTL: { flexDirection: 'row-reverse' },
  scroller: { marginHorizontal: -24 },
  scrollContent: { paddingHorizontal: 24 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
    backgroundColor: 'rgba(36,17,9,0.55)',
    paddingVertical: 9,
    paddingHorizontal: 15,
    marginBottom: 8,
  },
  chipSeg: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    borderRadius: 14,
    paddingHorizontal: 2,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textSeg: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.85 },
  text: { color: NightPalette.dimText, fontSize: 14, lineHeight: 21 },
  textOn: { color: NightPalette.voidBlack, fontFamily: FONT.bold },
});
