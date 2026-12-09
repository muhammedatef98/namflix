/**
 * Keeps both home-screen widgets in step with the last sound and language.
 * Best-effort: a missing native module (Expo Go, web, tests) is ignored.
 */
import { Platform } from 'react-native';
import { loadWidgetContent, type WidgetContent } from '@/lib/widgetContent';

export const APP_GROUP = 'group.com.namflix.app';

async function syncAndroid(content: WidgetContent): Promise<void> {
  const [{ requestWidgetUpdate }, { LastSoundWidget, WIDGET_NAME }] = await Promise.all([
    import('react-native-android-widget'),
    import('@/widgets/LastSoundWidget'),
  ]);
  await requestWidgetUpdate({ widgetName: WIDGET_NAME, renderWidget: () => LastSoundWidget({ content }) });
}

async function syncIos(content: WidgetContent): Promise<void> {
  const { ExtensionStorage } = await import('@bacons/apple-targets');
  const storage = new ExtensionStorage(APP_GROUP);
  storage.set('widget', { kicker: content.kicker, title: content.title, cta: content.cta });
  ExtensionStorage.reloadWidget();
}

export async function syncWidgets(): Promise<void> {
  try {
    const content = await loadWidgetContent();
    if (Platform.OS === 'android') await syncAndroid(content);
    else if (Platform.OS === 'ios') await syncIos(content);
  } catch {
    // No widget support in this runtime.
  }
}
