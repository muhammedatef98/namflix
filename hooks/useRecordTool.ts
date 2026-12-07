import { useEffect } from 'react';
import { recordToolUse } from '@/lib/nightTracking';

/**
 * Record that a tool/method screen was used tonight (nightly Sleep Log).
 */
export function useRecordTool(toolId: string): void {
  useEffect(() => {
    void recordToolUse(toolId);
  }, [toolId]);
}
