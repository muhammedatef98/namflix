/**
 * Capture a view as a PNG and open the system share sheet. Falls back to a
 * plain-text share when capture or file sharing isn't available.
 */
import type { RefObject } from 'react';
import { Share, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

export async function shareView(ref: RefObject<View | null>, fallbackText: string, dialogTitle: string): Promise<void> {
  try {
    if (ref.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle, UTI: 'public.png' });
      return;
    }
  } catch {
    // fall through to a text share
  }
  await Share.share({ message: fallbackText }).catch(() => undefined);
}
