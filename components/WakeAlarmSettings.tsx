/** Settings card for the gentle wake-up: on/off, time, and fade-in length. */
import { useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, Switch, Platform, Alert } from 'react-native';
import { Text } from '@/components/AppText';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Haptics from '@/lib/haptics';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { SOUND_TRACKS } from '@/lib/mediaLibrary';
import { playableUri } from '@/lib/offlineAudio';
import { useLocale } from '@/contexts/LocaleContext';
import { formatClock } from '@/lib/clock';
import { pickerLocale, useClockFormat } from '@/lib/timeFormat';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import { ensurePermission } from '@/lib/notifications';
import { DEFAULT_WAKE, RAMP_OPTIONS, WAKE_SOUND_IDS, loadWakeAlarm, saveWakeAlarm, type WakeAlarm } from '@/lib/wakeAlarm';

const PREVIEW_MS = 6000;
const PREVIEW_VOLUME = 0.6;

export function WakeAlarmSettings() {
  const { t, lang, arabicStyle, isRTL } = useLocale();
  const { accent } = useTheme();
  const clockFormat = useClockFormat();
  const [alarm, setAlarm] = useState<WakeAlarm>(DEFAULT_WAKE);
  const [picking, setPicking] = useState(false);
  const num = (s: string) => (lang === 'ar' ? s.replace(/[0-9]/g, (d) => arabicDigits(Number(d))) : s);

  useEffect(() => {
    void loadWakeAlarm().then(setAlarm);
  }, []);

  // A short preview when a wake sound is picked.
  const previewRef = useRef<{ player: AudioPlayer; timer: ReturnType<typeof setTimeout> } | null>(null);
  const stopPreview = () => {
    if (!previewRef.current) return;
    clearTimeout(previewRef.current.timer);
    previewRef.current.player.release();
    previewRef.current = null;
  };
  useEffect(() => stopPreview, []);

  const pickSound = (id: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    void commit({ ...alarm, soundId: id });
    stopPreview();
    const track = SOUND_TRACKS.find((s) => s.id === id);
    if (!track) return;
    try {
      const player = createAudioPlayer({ uri: playableUri(track) });
      player.volume = PREVIEW_VOLUME;
      player.play();
      previewRef.current = { player, timer: setTimeout(stopPreview, PREVIEW_MS) };
    } catch {
      // preview is a nicety; the choice is still saved
    }
  };

  const commit = async (next: WakeAlarm) => {
    if (next.enabled && !alarm.enabled && !(await ensurePermission())) {
      Alert.alert(t('wakeTitle'), t('wakeNeedsNotifications'));
      return;
    }
    setAlarm(await saveWakeAlarm(next, lang, arabicStyle));
  };

  const onTime = (e: DateTimePickerEvent, d?: Date) => {
    if (Platform.OS !== 'ios') setPicking(false);
    if (e.type === 'dismissed' || !d) return;
    void commit({ ...alarm, hour: d.getHours(), minute: d.getMinutes() });
  };

  const pickerValue = () => {
    const d = new Date();
    d.setHours(alarm.hour, alarm.minute, 0, 0);
    return d;
  };

  return (
    <View style={styles.card}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={styles.text}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('wakeTitle')}</Text>
          <Text style={[styles.sub, isRTL && styles.rtl]}>{t('wakeSub')}</Text>
        </View>
        <Switch
          value={alarm.enabled}
          onValueChange={(v) => {
            Haptics.selectionAsync().catch(() => undefined);
            void commit({ ...alarm, enabled: v });
          }}
          trackColor={{ false: NightPalette.surface, true: accent }}
          thumbColor="#F2C9A6"
        />
      </View>
      {alarm.enabled && (
        <>
          <Pressable onPress={() => setPicking(!picking)} style={[styles.timeRow, isRTL && styles.rowRTL]} accessibilityRole="button">
            <Text style={[styles.label, isRTL && styles.rtl]}>{t('wakeAt')}</Text>
            <Text style={[styles.time, { color: accent }]}>{formatClock(alarm.hour * 60 + alarm.minute, lang === 'ar')}</Text>
          </Pressable>
          {picking && (
            <DateTimePicker
              value={pickerValue()}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onTime}
              themeVariant="dark"
              locale={pickerLocale(clockFormat)}
              is24Hour={clockFormat === '24'}
            />
          )}
          <Text style={[styles.label, styles.rampLabel, isRTL && styles.rtl]}>{t('wakeRamp')}</Text>
          <View style={[styles.chips, isRTL && styles.rowRTL]}>
            {RAMP_OPTIONS.map((m) => {
              const on = alarm.rampMin === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => void commit({ ...alarm, rampMin: m })}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.chip, on && { backgroundColor: accent, borderColor: accent }]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{`${num(String(m))} ${t('minShort')}`}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.label, styles.rampLabel, isRTL && styles.rtl]}>{t('wakeSound')}</Text>
          <View style={[styles.chips, isRTL && styles.rowRTL]}>
            {WAKE_SOUND_IDS.map((id) => {
              const track = SOUND_TRACKS.find((s) => s.id === id);
              if (!track) return null;
              const on = alarm.soundId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => pickSound(id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.chip, on && { backgroundColor: accent, borderColor: accent }]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{lang === 'ar' ? track.title.ar : track.title.en}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.hint, isRTL && styles.rtl]}>{t('wakeHint')}</Text>
        </>
      )}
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
    marginBottom: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1 },
  title: { color: '#F2C9A6', fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  sub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 2 },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(140,42,18,0.2)',
  },
  label: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20 },
  rampLabel: { marginTop: 12, marginBottom: 8 },
  time: { fontSize: 18, fontFamily: FONT.bold, lineHeight: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(140,42,18,0.4)' },
  chipText: { color: NightPalette.dimText, fontSize: 12.5, fontFamily: FONT.medium, lineHeight: 18 },
  chipTextOn: { color: NightPalette.voidBlack },
  hint: { color: NightPalette.dimText, fontSize: 11.5, lineHeight: 18, marginTop: 12 },
});
