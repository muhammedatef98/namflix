import { Component, type ReactNode } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AppText';
import { NightPalette, FONT } from '@/constants/theme';
import { logError } from '@/lib/errorLog';

/**
 * Catches render/runtime errors anywhere below it so a single screen crash
 * shows a calm recovery card instead of a white screen or a hard close.
 * It sits ABOVE the locale provider, so the copy is intentionally bilingual
 * and static (no hooks). Errors are written to the on-device log only.
 */

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    void logError(error);
  }

  reset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <View style={styles.fill}>
        <View style={styles.card}>
          <Text style={styles.title}>Something interrupted the calm</Text>
          <Text style={styles.titleAr}>حدث خطأ غير متوقع</Text>
          <Text style={styles.body}>
            The screen hit an unexpected error. Your sounds and settings are safe.
          </Text>
          <Text style={styles.bodyAr}>
            واجهت الشاشة خطأ غير متوقع. أصواتك وإعداداتك محفوظة.
          </Text>
          <Pressable
            onPress={this.reset}
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Try again / إعادة المحاولة"
          >
            <Text style={styles.btnText}>Try again · إعادة المحاولة</Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: NightPalette.voidBlack,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: { alignItems: 'center', gap: 10, maxWidth: 340 },
  title: { color: '#F2C9A6', fontSize: 20, fontFamily: FONT.bold, textAlign: 'center', lineHeight: 28 },
  titleAr: { color: '#F2C9A6', fontSize: 17, textAlign: 'center', lineHeight: 26, writingDirection: 'rtl' },
  body: { color: NightPalette.dimText, fontSize: 15, textAlign: 'center', lineHeight: 24, marginTop: 6 },
  bodyAr: { color: NightPalette.dimText, fontSize: 15, textAlign: 'center', lineHeight: 24, writingDirection: 'rtl' },
  btn: {
    marginTop: 18,
    backgroundColor: NightPalette.amber,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  btnPressed: { opacity: 0.8 },
  btnText: { color: NightPalette.voidBlack, fontSize: 14, fontFamily: FONT.bold, lineHeight: 20 },
});
