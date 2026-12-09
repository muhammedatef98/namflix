import { buildWidgetContent, RESUME_URI } from '@/lib/widgetContent';

describe('widget content', () => {
  test('shows the last sound in the chosen language', () => {
    const c = buildWidgetContent('rain-soft', 'en', 'fusha');
    expect(c).toEqual({ kicker: 'Tonight', title: 'Soft Rain', cta: 'Tap to play', uri: RESUME_URI });
  });

  test('falls back to a default sound when none was played', () => {
    expect(buildWidgetContent(null, 'ar', 'eg').title).toBe('مطر ناعم');
    expect(buildWidgetContent('gone-id', 'ar', 'eg').cta).toBe('دوس وشغّل');
  });
});
