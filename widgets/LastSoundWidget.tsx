/** Android home-screen widget: the last sound, one tap to play it. */
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetContent } from '@/lib/widgetContent';

export const WIDGET_NAME = 'LastSound';

export function LastSoundWidget({ content }: { content: WidgetContent }) {
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: content.uri }}
      accessibilityLabel={`${content.title} · ${content.cta}`}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#1A0B05',
        borderRadius: 22,
        padding: 16,
        justifyContent: 'space-between',
      }}
    >
      <TextWidget text={content.kicker} style={{ fontSize: 12, color: '#C24E1A', fontWeight: 'bold' }} />
      <TextWidget text={content.title} maxLines={2} style={{ fontSize: 18, color: '#F2C9A6', fontWeight: 'bold' }} />
      <FlexWidget
        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#C24E1A', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}
      >
        <TextWidget text={`▶  ${content.cta}`} style={{ fontSize: 13, color: '#0A0402', fontWeight: 'bold' }} />
      </FlexWidget>
    </FlexWidget>
  );
}
