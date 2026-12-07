import { useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { recordToolUse } from '@/lib/nightTracking';

/**
 * Record that a tool/method screen was used tonight (nightly Sleep Log), with a
 * soft haptic to mark the session starting.
 */
export function useRecordTool(toolId: string): void {
  useEffect(() => {
    void recordToolUse(toolId);
    // A soft tap marks the start of a session — felt, not seen.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
  }, [toolId]);
}
