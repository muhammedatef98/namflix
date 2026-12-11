/**
 * react-native's Text, scaled by the in-app text size from Settings.
 * Only text that sets its own fontSize is scaled; nested text without one
 * inherits the (already scaled) size of its parent.
 */
import { forwardRef, type ElementRef } from 'react';
import { Text as RNText, StyleSheet, type TextProps } from 'react-native';
import { useTextScale } from '@/lib/textScale';

export const Text = forwardRef<ElementRef<typeof RNText>, TextProps>(function AppText({ style, ...rest }, ref) {
  const scale = useTextScale();
  if (scale === 1) return <RNText ref={ref} style={style} {...rest} />;
  const flat = StyleSheet.flatten(style) ?? {};
  if (typeof flat.fontSize !== 'number') return <RNText ref={ref} style={style} {...rest} />;
  const scaled = {
    fontSize: flat.fontSize * scale,
    ...(typeof flat.lineHeight === 'number' ? { lineHeight: flat.lineHeight * scale } : {}),
  };
  return <RNText ref={ref} style={[style, scaled]} {...rest} />;
});
