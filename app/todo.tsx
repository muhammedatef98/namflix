/**
 * Tomorrow list — park tomorrow's tasks on "paper" so they stop looping at
 * lights-out. See lib/todoList.ts for the study behind it.
 */
import { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from 'react-native';
import { Text } from '@/components/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from '@/lib/haptics';
import { BackButton } from '@/components/BackButton';
import { StarField } from '@/components/StarField';
import { useLocale } from '@/contexts/LocaleContext';
import { useTheme } from '@/contexts/ThemeContext';
import { NightPalette, FONT } from '@/constants/theme';
import { useRecordTool } from '@/hooks/useRecordTool';
import { loadTodo, saveTodo, MAX_ITEMS, MAX_ITEM_LENGTH } from '@/lib/todoList';

const START_ROWS = 3;

export default function TodoScreen() {
  useRecordTool('todo');
  const { t, isRTL } = useLocale();
  const { accent } = useTheme();
  const [items, setItems] = useState<string[]>(() => Array(START_ROWS).fill(''));
  const [saved, setSaved] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    void loadTodo().then((list) => {
      if (!list || list.items.length === 0) return;
      const rows = [...list.items];
      while (rows.length < START_ROWS) rows.push('');
      setItems(rows);
    });
  }, []);

  const setAt = (i: number, v: string) => {
    setSaved(false);
    setItems((prev) => prev.map((x, j) => (j === i ? v : x)));
  };

  const addRow = () => {
    if (items.length >= MAX_ITEMS) return;
    setItems((prev) => [...prev, '']);
    setTimeout(() => inputs.current[items.length]?.focus(), 50);
  };

  const filled = items.some((x) => x.trim().length > 0);

  const done = async () => {
    Keyboard.dismiss();
    await saveTodo(items).catch(() => undefined);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    setSaved(true);
  };

  return (
    <LinearGradient colors={[NightPalette.deepEmber, NightPalette.voidBlack]} style={styles.fill}>
      <StarField />
      <SafeAreaView style={styles.fill}>
        <BackButton />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            <Text style={[styles.title, isRTL && styles.textRTL]}>{t('todoTitle')}</Text>
            <Text style={[styles.sub, isRTL && styles.textRTL]}>{t('todoSub')}</Text>

            <View style={styles.list}>
              {items.map((value, i) => (
                <View key={i} style={[styles.row, isRTL && styles.rowRTL]}>
                  <View style={[styles.dot, { borderColor: accent }]} />
                  <TextInput
                    ref={(r) => {
                      inputs.current[i] = r;
                    }}
                    value={value}
                    onChangeText={(v) => setAt(i, v)}
                    placeholder={i === 0 ? t('todoPlaceholder') : ''}
                    placeholderTextColor={NightPalette.dimText}
                    maxLength={MAX_ITEM_LENGTH}
                    returnKeyType={i === items.length - 1 ? 'done' : 'next'}
                    onSubmitEditing={() => inputs.current[i + 1]?.focus()}
                    blurOnSubmit={i === items.length - 1}
                    style={[styles.input, isRTL && styles.textRTL]}
                  />
                </View>
              ))}
            </View>

            {items.length < MAX_ITEMS && (
              <Pressable onPress={addRow} accessibilityRole="button" style={styles.addRow}>
                <Text style={[styles.addText, { color: accent }, isRTL && styles.textRTL]}>{t('todoAdd')}</Text>
              </Pressable>
            )}

            <Pressable
              onPress={done}
              disabled={!filled}
              accessibilityRole="button"
              style={[styles.button, { backgroundColor: accent }, !filled && styles.buttonOff]}
            >
              <Text style={styles.buttonText}>{t('todoDone')}</Text>
            </Pressable>

            {saved && <Text style={[styles.saved, isRTL && styles.textRTL]}>{t('todoSaved')}</Text>}

            <Text style={[styles.evidence, isRTL && styles.textRTL]}>{t('todoEvidence')}</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 48 },
  title: { marginTop: 40, fontSize: 28, lineHeight: 42, fontFamily: FONT.light, color: NightPalette.textPrimary },
  sub: { marginTop: 4, fontSize: 15, lineHeight: 24, color: NightPalette.dimText },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },
  list: { marginTop: 24, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 14, height: 14, borderRadius: 4, borderWidth: 1.5 },
  input: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(140,42,18,0.35)',
    paddingVertical: 10,
    color: NightPalette.textPrimary,
    fontSize: 15,
  },
  addRow: { marginTop: 14, paddingVertical: 6 },
  addText: { fontSize: 13.5, fontFamily: FONT.medium },
  button: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  buttonOff: { opacity: 0.4 },
  buttonText: { color: NightPalette.voidBlack, fontFamily: FONT.bold, fontSize: 15 },
  saved: { marginTop: 14, color: '#F2C9A6', fontSize: 14, lineHeight: 22 },
  evidence: { marginTop: 28, color: NightPalette.dimText, fontSize: 12, lineHeight: 19 },
});
