import { StyleSheet } from 'react-native';
import { NightPalette, FONT } from '@/constants/theme';

/** Shared layout for the single-question planning screens (caffeine, bath). */
export const plannerStyles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 40 },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  title: { fontSize: 26, fontFamily: FONT.bold, lineHeight: 38, color: NightPalette.textPrimary },
  sub: { fontSize: 13, lineHeight: 21, color: NightPalette.dimText, marginTop: 4 },
  q: { fontSize: 14, fontFamily: FONT.medium, color: '#F2C9A6', marginTop: 24, marginBottom: 10, lineHeight: 22 },
  evidence: { color: NightPalette.dimText, fontSize: 12, lineHeight: 20, marginTop: 18, fontStyle: 'italic' },
});
