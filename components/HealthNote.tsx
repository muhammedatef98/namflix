/**
 * One-line Apple Health / Health Connect note shown where Health data is
 * produced: under the diary's save button and at the bottom of each breathing
 * / relaxation screen. App Review (Guideline 2.5.1) needs the integration to be
 * visible where it acts, not only in Settings. When sync is off, the line links
 * to Settings; nothing is written until the person turns it on there.
 */
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Platform } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { NightPalette } from '@/constants/theme';
import { isHealthAvailable, isHealthEnabled } from '@/lib/health';

type Props = { kind: 'sleep' | 'mindful' };

export function HealthNote({ kind }: Props) {
  const { t, isRTL } = useLocale();
  const router = useRouter();
  const [state, setState] = useState<'hidden' | 'on' | 'off'>('hidden');

  // Re-check on focus so coming back from Settings shows the new state.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void Promise.all([isHealthAvailable(), isHealthEnabled()]).then(([available, enabled]) => {
        if (alive) setState(!available ? 'hidden' : enabled ? 'on' : 'off');
      });
      return () => {
        alive = false;
      };
    }, []),
  );

  if (state === 'hidden') return null;

  const app = Platform.OS === 'ios' ? t('healthAppIos') : t('healthAppAndroid');
  const key = state === 'off' ? 'healthNoteOff' : kind === 'sleep' ? 'healthNoteSleepOn' : 'healthNoteMindfulOn';
  const text = `♥  ${t(key).replace('{app}', app)}`;

  if (state === 'on') {
    return <Text style={[styles.note, isRTL && styles.rtl]}>{text}</Text>;
  }
  return (
    <Pressable onPress={() => router.push('/settings')} hitSlop={8} accessibilityRole="link">
      <Text style={[styles.note, styles.link, isRTL && styles.rtl]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  note: {
    color: NightPalette.dimText,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 24,
  },
  link: { textDecorationLine: 'underline' },
  rtl: { writingDirection: 'rtl' },
});
