import { useEffect, useRef } from 'react';

/**
 * Tells a parent whether this card is showing, each time that changes. Lets
 * the home screen's PromptSlot show only the most important card at a time.
 */
export function useReportVisibility(visible: boolean, onChange?: (visible: boolean) => void): void {
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    cb.current?.(visible);
  }, [visible]);
}
