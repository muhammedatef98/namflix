/**
 * The moment we ask for notification permission. Not on first launch: only
 * once the person has opened Namflix a few times (they have seen what it does),
 * and only while every reminder is still off. "Yes" turns on the "bedtime is
 * getting close" reminder, which is what triggers the system permission sheet.
 * "Not now" hides the card for good; Settings keeps the switch.
 */
import { useReportVisibility } from '@/hooks/useReportVisibility';
import { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet, Alert } from 'react-native';
import { Text } from '@/components/AppText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '@/lib/haptics';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT, SPACE } from '@/constants/theme';
import { getAppUses } from '@/lib/rating';
import { anyReminderOn, applyReminders, loadReminders } from '@/lib/notifications';

const DISMISSED_KEY = 'namflix.reminderInvite.dismissed';
/** Launches before we ask — the first visit is for the app, not for permissions. */
export const INVITE_AFTER_USES = 2;

export function ReminderInvite({ onVisibilityChange }: { onVisibilityChange?: (visible: boolean) => void } = {}) {
  const { t, lang, arabicStyle, isRTL } = useLocale();
  const { accent } = useTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const [uses, dismissed, reminders] = await Promise.all([
        getAppUses(),
        AsyncStorage.getItem(DISMISSED_KEY).catch(() => '1'),
        loadReminders(),
      ]);
      if (alive) setVisible(uses >= INVITE_AFTER_USES && !dismissed && !anyReminderOn(reminders));
    })();
    return () => {
      alive = false;
    };
  }, []);

  useReportVisibility(visible, onVisibilityChange);
  if (!visible) return null;

  const close = () => {
    setVisible(false);
    AsyncStorage.setItem(DISMISSED_KEY, '1').catch(() => undefined);
  };

  const accept = async () => {
    Haptics.selectionAsync().catch(() => undefined);
    const current = await loadReminders();
    const saved = await applyReminders(
      { ...current, winddown: { ...current.winddown, enabled: true } },
      lang,
      arabicStyle,
    );
    if (!saved.winddown.enabled) Alert.alert(t('remindersTitle'), t('reminderDenied'));
    close();
  };

  return (
    <View style={[styles.card, { borderColor: accent }]}>
      <Text style={[styles.title, isRTL && styles.rtl]}>{t('reminderInviteTitle')}</Text>
      <Text style={[styles.body, isRTL && styles.rtl]}>{t('reminderInviteBody')}</Text>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <Pressable
          onPress={accept}
          accessibilityRole="button"
          style={({ pressed }) => [styles.yes, { backgroundColor: accent }, pressed && styles.pressed]}
        >
          <Text style={styles.yesText}>{t('reminderInviteYes')}</Text>
        </Pressable>
        <Pressable onPress={close} hitSlop={8} accessibilityRole="button">
          <Text style={styles.noText}>{t('reminderInviteNo')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACE.cardGap,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    backgroundColor: 'rgba(74,26,10,0.35)',
  },
  title: { color: '#F2C9A6', fontSize: 16, fontFamily: FONT.bold, lineHeight: 24 },
  body: { color: NightPalette.textPrimary, opacity: 0.85, fontSize: 15, lineHeight: 24, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 14 },
  rowRTL: { flexDirection: 'row-reverse' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  yes: { borderRadius: 999, paddingVertical: 10, paddingHorizontal: 20 },
  yesText: { color: NightPalette.voidBlack, fontSize: 14, fontFamily: FONT.bold, lineHeight: 20 },
  noText: { color: NightPalette.dimText, fontSize: 14, fontFamily: FONT.medium, lineHeight: 20 },
  pressed: { opacity: 0.85 },
});
