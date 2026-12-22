/**
 * Settings block for the bedtime and the three daily reminders. One bedtime
 * drives both evening reminders; the morning check-in keeps its own time.
 */
import { useCallback, useEffect, useState } from 'react';
import { View, Pressable, StyleSheet, Switch, Platform, Alert } from 'react-native';
import { Text } from '@/components/AppText';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { formatClock } from '@/lib/clock';
import { pickerLocale, useClockFormat } from '@/lib/timeFormat';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { arabicDigits } from '@/lib/i18n';
import { DEFAULT_BED, loadBedtime, saveBedtime, type Bedtime } from '@/lib/bedtime';
import * as Notifications from 'expo-notifications';
import { isWeeklyNoticeOn, scheduleWeeklyNotice, setWeeklyNoticeOn } from '@/lib/weeklyNotice';
import {
  applyReminders,
  ensurePermission,
  loadReminders,
  minutesBefore,
  rescheduleReminders,
  DEFAULT_REMINDERS,
  LEAD_OPTIONS,
  type RemindersState,
} from '@/lib/notifications';

type Picking = 'bedtime' | 'morning' | null;

export function ReminderSettings() {
  const { t, lang, arabicStyle, isRTL } = useLocale();
  const { accent } = useTheme();
  const clockFormat = useClockFormat();
  const [reminders, setReminders] = useState<RemindersState>(DEFAULT_REMINDERS);
  const [bed, setBed] = useState<Bedtime>(DEFAULT_BED);
  const [picking, setPicking] = useState<Picking>(null);
  // Shown on only when it can actually arrive: switched on and allowed.
  const [weekly, setWeekly] = useState(false);

  useEffect(() => {
    void Promise.all([loadReminders(), loadBedtime()]).then(([r, b]) => {
      setReminders(r);
      if (b) setBed(b);
    });
    void Promise.all([isWeeklyNoticeOn(), Notifications.getPermissionsAsync().catch(() => null)]).then(
      ([on, permission]) => setWeekly(on && permission?.granted === true),
    );
  }, []);

  const toggleWeekly = async (on: boolean) => {
    Haptics.selectionAsync().catch(() => undefined);
    if (on && !(await ensurePermission())) {
      Alert.alert(t('remindersTitle'), t('reminderDenied'));
      return;
    }
    setWeekly(on);
    await setWeeklyNoticeOn(on);
    await scheduleWeeklyNotice(lang, arabicStyle);
  };

  const num = (s: string) => (lang === 'ar' ? s.replace(/\d/g, (d) => arabicDigits(Number(d))) : s);
  const clock = (b: Bedtime) => formatClock(b.hour * 60 + b.minute, lang === 'ar');

  const commit = useCallback(
    async (next: RemindersState, turnedOn: boolean) => {
      const saved = await applyReminders(next, lang, arabicStyle);
      setReminders(saved);
      if (turnedOn && !saved.winddown.enabled && !saved.bedtime.enabled && !saved.morning.enabled) {
        Alert.alert(t('remindersTitle'), t('reminderDenied'));
      }
    },
    [lang, arabicStyle, t],
  );

  const onTime = async (which: 'bedtime' | 'morning', event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS !== 'ios') setPicking(null);
    if (event.type === 'dismissed' || !date) return;
    const picked = { hour: date.getHours(), minute: date.getMinutes() };
    if (which === 'bedtime') {
      setBed(picked);
      await saveBedtime(picked);
      await rescheduleReminders(lang, arabicStyle);
    } else {
      await commit({ ...reminders, morning: { ...reminders.morning, ...picked } }, false);
    }
  };

  const pickerValue = (b: Bedtime) => {
    const d = new Date();
    d.setHours(b.hour, b.minute, 0, 0);
    return d;
  };

  const toggle = (patch: Partial<RemindersState>, on: boolean) => {
    Haptics.selectionAsync().catch(() => undefined);
    void commit({ ...reminders, ...patch }, on);
  };

  const row = (title: string, sub: string, value: boolean, onChange: (v: boolean) => void) => (
    <View style={[styles.cardRow, isRTL && styles.rowRTL]}>
      <View style={styles.cardText}>
        <Text style={[styles.cardTitle, isRTL && styles.rtl]}>{title}</Text>
        <Text style={[styles.cardSub, isRTL && styles.rtl]}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: NightPalette.surface, true: accent }}
        thumbColor="#F2C9A6"
      />
    </View>
  );

  const picker = (which: 'bedtime' | 'morning', value: Bedtime) =>
    picking === which && (
      <DateTimePicker
        value={pickerValue(value)}
        mode="time"
        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        onChange={(e, d) => onTime(which, e, d)}
        themeVariant="dark"
        locale={pickerLocale(clockFormat)}
        is24Hour={clockFormat === '24'}
      />
    );

  return (
    <View>
      {/* The one bedtime everything else follows */}
      <View style={styles.card}>
        <Pressable
          onPress={() => setPicking(picking === 'bedtime' ? null : 'bedtime')}
          style={[styles.cardRow, isRTL && styles.rowRTL]}
          accessibilityRole="button"
        >
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, isRTL && styles.rtl]}>{t('yourBedtime')}</Text>
            <Text style={[styles.cardSub, isRTL && styles.rtl]}>{t('yourBedtimeSub')}</Text>
          </View>
          <Text style={[styles.timeValue, { color: accent }]}>{clock(bed)}</Text>
        </Pressable>
        {picker('bedtime', bed)}
      </View>

      {/* "Bedtime is getting close" */}
      <View style={styles.card}>
        {row(t('reminderWinddown'), t('reminderWinddownSub'), reminders.winddown.enabled, (v) =>
          toggle({ winddown: { ...reminders.winddown, enabled: v } }, v),
        )}
        {reminders.winddown.enabled && (
          <View style={styles.leadWrap}>
            <Text style={[styles.timeLabel, isRTL && styles.rtl]}>
              {`${t('reminderAt')} ${clock(minutesBefore(bed, reminders.winddown.leadMin))}`}
            </Text>
            <View style={[styles.chips, isRTL && styles.rowRTL]}>
              {LEAD_OPTIONS.map((m) => {
                const on = reminders.winddown.leadMin === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => toggle({ winddown: { enabled: true, leadMin: m } }, false)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={[styles.chip, on && { backgroundColor: accent, borderColor: accent }]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>
                      {`${num(String(m))} ${t('minutesBeforeShort')}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* At bedtime itself */}
      <View style={styles.card}>
        {row(t('reminderAtBedtime'), t('reminderAtBedtimeSub'), reminders.bedtime.enabled, (v) =>
          toggle({ bedtime: { enabled: v } }, v),
        )}
      </View>

      {/* Morning check-in */}
      <View style={styles.card}>
        {row(t('reminderMorning'), t('reminderMorningSub'), reminders.morning.enabled, (v) =>
          toggle({ morning: { ...reminders.morning, enabled: v } }, v),
        )}
        {reminders.morning.enabled && (
          <Pressable
            onPress={() => setPicking(picking === 'morning' ? null : 'morning')}
            style={[styles.timeRow, isRTL && styles.rowRTL]}
            accessibilityRole="button"
          >
            <Text style={[styles.timeLabel, isRTL && styles.rtl]}>{t('reminderTime')}</Text>
            <Text style={[styles.timeValue, { color: accent }]}>{clock(reminders.morning)}</Text>
          </Pressable>
        )}
        {picker('morning', reminders.morning)}
      </View>

      {/* Friday-morning summary of the week */}
      <View style={styles.card}>
        {row(t('reminderWeekly'), t('reminderWeeklySub'), weekly, (v) => void toggleWeekly(v))}
      </View>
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
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardText: { flex: 1 },
  cardTitle: { color: '#F2C9A6', fontSize: 15, lineHeight: 22, fontFamily: FONT.medium },
  cardSub: { color: NightPalette.dimText, fontSize: 15, lineHeight: 24, marginTop: 2 },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(140,42,18,0.2)',
  },
  timeLabel: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20 },
  timeValue: { fontSize: 18, fontFamily: FONT.bold, lineHeight: 24 },
  leadWrap: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(140,42,18,0.2)', gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.4)',
  },
  chipText: { color: NightPalette.dimText, fontSize: 12.5, fontFamily: FONT.medium, lineHeight: 18 },
  chipTextOn: { color: NightPalette.voidBlack },
});
