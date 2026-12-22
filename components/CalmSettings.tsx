/**
 * Settings for a calmer screen at night: shooting stars in the backgrounds,
 * and vibration on taps. Both are on by default.
 */
import { View, StyleSheet } from 'react-native';
import { useLocale } from '@/contexts/LocaleContext';
import { SwitchSetting } from '@/components/SwitchSetting';
import { setMeteorsOn, useMeteorsOn } from '@/lib/meteors';
import { setHapticsOn, useHapticsOn } from '@/lib/haptics';

export function CalmSettings() {
  const { t } = useLocale();
  const meteorsOn = useMeteorsOn();
  const hapticsOn = useHapticsOn();

  return (
    <View style={styles.group}>
      <SwitchSetting
        title={t('meteorsTitle')}
        subtitle={t('meteorsSub')}
        value={meteorsOn}
        onChange={(next) => void setMeteorsOn(next)}
      />
      <SwitchSetting
        title={t('hapticsTitle')}
        subtitle={t('hapticsSub')}
        value={hapticsOn}
        onChange={(next) => void setHapticsOn(next)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 8 },
});
