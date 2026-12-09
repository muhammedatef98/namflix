/**
 * Deep link target for the home-screen widget and voice shortcuts
 * (namflix://resume): opens the last sound's player, which starts playing.
 * Locked sounds go through the player's own paywall redirect.
 */
import { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { NightPalette } from '@/constants/theme';
import { getLastTrack } from '@/lib/lastSession';
import { SOUND_TRACKS } from '@/lib/mediaLibrary';
import { DEFAULT_WIDGET_TRACK } from '@/lib/widgetContent';

export default function ResumeScreen() {
  const router = useRouter();
  useEffect(() => {
    void getLastTrack().then((id) => {
      const track = SOUND_TRACKS.find((s) => s.id === id) ?? SOUND_TRACKS.find((s) => s.id === DEFAULT_WIDGET_TRACK);
      router.replace(track ? `/player/${track.id}` : '/');
    });
  }, [router]);
  return <View style={{ flex: 1, backgroundColor: NightPalette.voidBlack }} />;
}
