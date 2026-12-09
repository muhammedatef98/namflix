/** Headless handler Android calls to draw the widget (added, updated, resized). */
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadWidgetContent } from '@/lib/widgetContent';
import { LastSoundWidget, WIDGET_NAME } from './LastSoundWidget';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetInfo.widgetName !== WIDGET_NAME) return;
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      props.renderWidget(<LastSoundWidget content={await loadWidgetContent()} />);
      break;
    default:
      break;
  }
}
