/**
 * Shows one card at a time out of several that each decide for themselves
 * whether they have something to say. Items are in priority order: the first
 * one that reports itself visible is shown; the rest stay mounted but hidden,
 * so they keep reporting and can take over when the first one goes away.
 */
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { pickFirstVisible } from '@/lib/promptPriority';

export type PromptItem = {
  key: string;
  render: (onVisibilityChange: (visible: boolean) => void) => ReactNode;
};

export function PromptSlot({ items }: { items: readonly PromptItem[] }) {
  const [visible, setVisible] = useState<Readonly<Record<string, boolean>>>({});

  const report = useCallback((key: string, v: boolean) => {
    setVisible((prev) => (prev[key] === v ? prev : { ...prev, [key]: v }));
  }, []);

  // One stable reporter per item, so cards don't re-run their effects.
  const reporters = useMemo(
    () => Object.fromEntries(items.map((it) => [it.key, (v: boolean) => report(it.key, v)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items.map((it) => it.key).join('|'), report],
  );

  const winner = pickFirstVisible(items.map((it) => it.key), visible);

  return (
    <>
      {items.map((it) => (
        <View key={it.key} style={it.key === winner ? undefined : styles.hidden}>
          {it.render(reporters[it.key])}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
});
