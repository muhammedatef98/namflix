/**
 * Settings hub: sleep reminders (local notifications), offline downloads
 * management, and an on-device diagnostics log. Everything here is on-device —
 * no account, nothing uploaded.
 */
import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { NightPalette, FONT } from '@/constants/theme';
import { trackById } from '@/lib/mediaLibrary';
import {
  loadReminders,
  setReminder,
  formatTime,
  type ReminderKind,
  type ReminderSetting,
  DEFAULT_REMINDERS,
} from '@/lib/notifications';
import { downloadedIds, removeDownload, clearAllDownloads } from '@/lib/offlineAudio';
import { getErrors, clearErrors, type ErrorEntry } from '@/lib/errorLog';

type RemindersState = Record<ReminderKind, ReminderSetting>;

export default function SettingsScreen() {
  const { t, tc, lang, isRTL } = useLocale();
  const { accent } = useTheme();

  const [reminders, setReminders] = useState<RemindersState>(DEFAULT_REMINDERS);
  const [picking, setPicking] = useState<ReminderKind | null>(null);
  const [downloads, setDownloads] = useState<string[]>([]);
  const [errors, setErrors] = useState<ErrorEntry[]>([]);

  const refresh = useCallback(async () => {
    const [r, d, e] = await Promise.all([loadReminders(), downloadedIds(), getErrors()]);
    setReminders(r);
    setDownloads(d);
    setErrors(e);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggleReminder = async (kind: ReminderKind, enabled: boolean) => {
    Haptics.selectionAsync().catch(() => undefined);
    const next = await setReminder(reminders, kind, { enabled }, lang);
    setReminders(next);
    if (enabled && !next[kind].enabled) Alert.alert(t('remindersTitle'), t('reminderDenied'));
  };

  const onTimeChange = async (kind: ReminderKind, event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS !== 'ios') setPicking(null);
    if (event.type === 'dismissed' || !date) return;
    const next = await setReminder(
      reminders,
      kind,
      { hour: date.getHours(), minute: date.getMinutes() },
      lang,
    );
    setReminders(next);
  };

  const onRemoveDownload = async (id: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    await removeDownload(id);
    setDownloads((prev) => prev.filter((x) => x !== id));
  };

  const onClearDownloads = () => {
    Alert.alert(t('downloadsClear'), '', [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('downloadsClear'),
        style: 'destructive',
        onPress: async () => {
          await clearAllDownloads();
          setDownloads([]);
        },
      },
    ]);
  };

  const onClearErrors = async () => {
    await clearErrors();
    setErrors([]);
  };

  const pickerDate = (kind: ReminderKind) => {
    const d = new Date();
    d.setHours(reminders[kind].hour, reminders[kind].minute, 0, 0);
    return d;
  };

  const renderReminder = (kind: ReminderKind, title: string, sub: string) => (
    <View style={styles.card}>
      <View style={[styles.cardRow, isRTL && styles.rowRTL]}>
        <View style={styles.cardText}>
          <Text style={[styles.cardTitle, isRTL && styles.rtl]}>{title}</Text>
          <Text style={[styles.cardSub, isRTL && styles.rtl]}>{sub}</Text>
        </View>
        <Switch
          value={reminders[kind].enabled}
          onValueChange={(v) => toggleReminder(kind, v)}
          trackColor={{ false: NightPalette.surface, true: accent }}
          thumbColor="#F2C9A6"
        />
      </View>
      {reminders[kind].enabled && (
        <Pressable
          onPress={() => setPicking(picking === kind ? null : kind)}
          style={[styles.timeRow, isRTL && styles.rowRTL]}
          accessibilityRole="button"
        >
          <Text style={[styles.timeLabel, isRTL && styles.rtl]}>{t('reminderTime')}</Text>
          <Text style={[styles.timeValue, { color: accent }]}>
            {formatTime(reminders[kind].hour, reminders[kind].minute)}
          </Text>
        </Pressable>
      )}
      {picking === kind && (
        <DateTimePicker
          value={pickerDate(kind)}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(e, d) => onTimeChange(kind, e, d)}
          themeVariant="dark"
        />
      )}
    </View>
  );

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={[styles.topRow, isRTL && styles.rowRTL]}>
          <BackButton />
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('settingsTitle')}</Text>

          {/* Reminders */}
          <Text style={[styles.section, isRTL && styles.rtl]}>{t('remindersTitle')}</Text>
          <Text style={[styles.sectionSub, isRTL && styles.rtl]}>{t('remindersSub')}</Text>
          {renderReminder('bedtime', t('reminderBedtime'), t('reminderBedtimeSub'))}
          {renderReminder('morning', t('reminderMorning'), t('reminderMorningSub'))}

          {/* Offline downloads */}
          <Text style={[styles.section, isRTL && styles.rtl]}>{t('downloadsSection')}</Text>
          <Text style={[styles.sectionSub, isRTL && styles.rtl]}>{t('downloadHint')}</Text>
          {downloads.length === 0 ? (
            <Text style={[styles.empty, isRTL && styles.rtl]}>{t('downloadsEmpty')}</Text>
          ) : (
            <View style={styles.card}>
              {downloads.map((id) => {
                const track = trackById(id);
                return (
                  <View key={id} style={[styles.downloadRow, isRTL && styles.rowRTL]}>
                    <Text style={[styles.downloadName, isRTL && styles.rtl]}>
                      {track ? tc(track.title) : id}
                    </Text>
                    <Pressable onPress={() => onRemoveDownload(id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('downloadRemove')}>
                      <Text style={styles.removeText}>{t('presetRemove')}</Text>
                    </Pressable>
                  </View>
                );
              })}
              <Pressable onPress={onClearDownloads} style={styles.clearBtn} accessibilityRole="button">
                <Text style={styles.clearText}>{t('downloadsClear')}</Text>
              </Pressable>
            </View>
          )}

          {/* Diagnostics */}
          <Text style={[styles.section, isRTL && styles.rtl]}>{t('diagnosticsTitle')}</Text>
          <Text style={[styles.sectionSub, isRTL && styles.rtl]}>{t('diagnosticsSub')}</Text>
          {errors.length === 0 ? (
            <Text style={[styles.empty, isRTL && styles.rtl]}>{t('diagnosticsEmpty')}</Text>
          ) : (
            <View style={styles.card}>
              {errors.slice(0, 6).map((e, i) => (
                <View key={`${e.at}-${i}`} style={styles.errorRow}>
                  <Text style={styles.errorWhen}>{e.at.slice(0, 19).replace('T', ' ')}</Text>
                  <Text style={styles.errorMsg} numberOfLines={2}>{e.message}</Text>
                </View>
              ))}
              <Pressable onPress={onClearErrors} style={styles.clearBtn} accessibilityRole="button">
                <Text style={styles.clearText}>{t('diagnosticsClear')}</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  topRow: { paddingHorizontal: 20, paddingTop: 6, flexDirection: 'row' },
  rowRTL: { flexDirection: 'row-reverse' },
  scroll: { paddingHorizontal: 24, paddingBottom: 48, paddingTop: 8 },
  title: { color: '#F2C9A6', fontSize: 28, fontFamily: FONT.bold, lineHeight: 40, marginBottom: 8 },
  section: { color: '#F2C9A6', fontSize: 15, fontFamily: FONT.medium, marginTop: 28, lineHeight: 22 },
  sectionSub: { color: NightPalette.dimText, fontSize: 12, lineHeight: 19, marginTop: 4, marginBottom: 12 },
  empty: { color: NightPalette.dimText, fontSize: 13, lineHeight: 20, marginTop: 4, opacity: 0.8 },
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
  cardSub: { color: NightPalette.dimText, fontSize: 12, lineHeight: 18, marginTop: 2 },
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
  downloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  downloadName: { color: '#F2C9A6', fontSize: 14, lineHeight: 20, flex: 1 },
  removeText: { color: '#D96A5A', fontSize: 13, lineHeight: 20 },
  clearBtn: { marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(140,42,18,0.2)', alignItems: 'center' },
  clearText: { color: '#D96A5A', fontSize: 13, lineHeight: 20 },
  errorRow: { paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(140,42,18,0.2)' },
  errorWhen: { color: NightPalette.dimText, fontSize: 11, lineHeight: 16 },
  errorMsg: { color: '#D99C6E', fontSize: 12, lineHeight: 18, marginTop: 2 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
});
