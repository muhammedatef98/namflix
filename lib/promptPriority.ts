/** The first key, in priority order, whose card reports itself visible. */
export function pickFirstVisible(
  order: readonly string[],
  visible: Readonly<Record<string, boolean>>,
): string | null {
  return order.find((key) => visible[key] === true) ?? null;
}
