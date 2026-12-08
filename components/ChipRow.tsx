import { Text, View, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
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
};

/** A wrap-row of single-select pills — the app's standard picker. */
export function ChipRow<T extends string | number>({
  options,
  selected,
  onSelect,
  accent,
  isRTL,
  label,
}: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.row, isRTL && styles.rowRTL]}>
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
              on && { backgroundColor: accent, borderColor: accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.text, on && styles.textOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowRTL: { flexDirection: 'row-reverse' },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
    backgroundColor: 'rgba(36,17,9,0.55)',
    paddingVertical: 9,
    paddingHorizontal: 15,
    marginBottom: 8,
  },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.85 },
  text: { color: NightPalette.dimText, fontSize: 14, lineHeight: 21 },
  textOn: { color: NightPalette.voidBlack, fontFamily: FONT.bold },
});
