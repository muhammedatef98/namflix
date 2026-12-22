/**
 * Settings: privacy, contact, Instagram, the tip jar (only for people who got
 * Namflix free for life with a code) and the medical disclaimer. Moved here
 * from the bottom of Home.
 */
import { View, Pressable, StyleSheet, Alert, Linking, type StyleProp, type TextStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { usePremium } from '@/contexts/PremiumContext';
import { SoundscapeCard } from '@/components/SoundscapeCard';
import { NightPalette, SPACE } from '@/constants/theme';
import { SUPPORT_EMAIL } from '@/lib/support';
import { INSTAGRAM_URL } from '@/lib/links';

export function AboutSettings({ headingStyle }: { headingStyle?: StyleProp<TextStyle> }) {
  const { t, isRTL } = useLocale();
  const { lifetimeViaCode } = usePremium();
  const router = useRouter();

  const openSupportMail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Namflix`).catch(() =>
      Alert.alert(t('contactSupport'), t('contactFailed')),
    );
  };

  const links: readonly { key: string; label: string; role: 'button' | 'link'; onPress: () => void }[] = [
    { key: 'privacy', label: t('privacyLink'), role: 'button', onPress: () => router.push('/privacy') },
    { key: 'support', label: t('contactSupport'), role: 'button', onPress: openSupportMail },
    {
      key: 'instagram',
      label: t('instagramLink'),
      role: 'link',
      onPress: () => void Linking.openURL(INSTAGRAM_URL).catch(() => undefined),
    },
  ];

  return (
    <View>
      <Text style={[headingStyle, isRTL && styles.rtl]}>{t('aboutSection')}</Text>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        {links.map((l) => (
          <Pressable
            key={l.key}
            onPress={l.onPress}
            accessibilityRole={l.role}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Text style={styles.btnText}>{l.label}</Text>
          </Pressable>
        ))}
      </View>
      {lifetimeViaCode && (
        <View style={styles.support}>
          <SoundscapeCard
            title={t('supportCardTitle')}
            subtitle={t('supportCardSub')}
            onPress={() => router.push('/support')}
          />
        </View>
      )}
      <Text style={[styles.disclaimer, isRTL && styles.rtl]}>{t('medicalDisclaimer')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginTop: 12 },
  btn: {
    minHeight: SPACE.touch,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.5)',
  },
  pressed: { opacity: 0.6 },
  btnText: { color: NightPalette.dimText, fontSize: 15, lineHeight: 22 },
  support: { marginTop: 18 },
  disclaimer: { marginTop: 22, color: NightPalette.dimText, fontSize: 13, lineHeight: 21 },
});
