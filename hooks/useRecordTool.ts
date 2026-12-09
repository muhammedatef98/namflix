import { useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { recordToolUse } from '@/lib/nightTracking';
import { syncMindfulSession } from '@/lib/health';

/** Breathing and relaxation tools whose time counts as mindful minutes. */
const MINDFUL_TOOLS = new Set(['breathe', 'pmr', 'bodyscan', 'autogenic', 'grounding', 'imagery']);

/**
 * Record that a tool/method screen was used tonight (nightly Sleep Log), with a
 * soft haptic to mark the session starting. For breathing / relaxation tools,
 * the time spent on the screen is offered to Apple Health / Health Connect as
 * mindful minutes when the person has turned that on (and it lasted ≥ 1 min).
 */
export function useRecordTool(toolId: string): void {
  useEffect(() => {
    void recordToolUse(toolId);
    // A soft tap marks the start of a session — felt, not seen.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
    if (!MINDFUL_TOOLS.has(toolId)) return;
    const start = new Date();
    return () => {
      void syncMindfulSession(start, new Date());
    };
  }, [toolId]);
}
