/**
 * Bottom sheet on the player: pick a second sound to play on top of the
 * current one. Picking hands both to the mixer (see the player screen).
 */
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AppText';
import { useLocale } from '@/contexts/LocaleContext';
import { PremiumBadge } from '@/components/PremiumBadge';
import { NightPalette, FONT } from '@/constants/theme';
import { CATEGORY_LABEL, type SoundTrack } from '@/lib/mediaLibrary';

type Props = {
  visible: boolean;
  tracks: readonly SoundTrack[];
  locked: boolean;
  accent: string;
  onPick: (trackId: string) => void;
  onClose: () => void;
};

export function LayerSheet({ visible, tracks, locked, accent, onPick, onClose }: Props) {
  const { t, tc, isRTL } = useLocale();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel={t('cancel')} />
      <View style={styles.sheet}>
        <View style={[styles.headRow, isRTL && styles.rowRTL]}>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t('layerSheetTitle')}</Text>
          {locked && <PremiumBadge compact />}
        </View>
        <Text style={[styles.note, isRTL && styles.rtl]}>{t('layerSheetNote')}</Text>
        <View style={[styles.grid, isRTL && styles.rowRTL]}>
          {tracks.map((tr) => (
            <Pressable
              key={tr.id}
              onPress={() => onPick(tr.id)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <Text style={[styles.itemTitle, isRTL && styles.rtl]} numberOfLines={1}>
                {tc(tr.title)}
              </Text>
              <Text style={[styles.itemKind, { color: accent }, isRTL && styles.rtl]} numberOfLines={1}>
                {tc(CATEGORY_LABEL[tr.category])}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onClose} style={styles.cancel} accessibilityRole="button">
          <Text style={styles.cancelText}>{t('cancel')}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: '#1A0B05',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(194,78,26,0.35)',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowRTL: { flexDirection: 'row-reverse' },
  title: { color: '#F2C9A6', fontSize: 18, fontFamily: FONT.bold, lineHeight: 28 },
  note: { color: NightPalette.dimText, fontSize: 14, lineHeight: 22, marginTop: 4, marginBottom: 16 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  item: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(140,42,18,0.35)',
    backgroundColor: 'rgba(36,17,9,0.7)',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  pressed: { opacity: 0.8 },
  itemTitle: { color: '#F2C9A6', fontSize: 15, fontFamily: FONT.medium, lineHeight: 22 },
  itemKind: { fontSize: 12, lineHeight: 18, marginTop: 2 },
  cancel: { alignSelf: 'center', marginTop: 18, paddingVertical: 8, paddingHorizontal: 20 },
  cancelText: { color: NightPalette.dimText, fontSize: 15, lineHeight: 22 },
});
