/**
 * Runs async tasks one after another, never overlapping. Used for notification
 * rescheduling: each run clears and re-creates notifications, so two runs
 * interleaving (e.g. at launch, before and after the saved language loads)
 * could leave duplicates or the wrong language. Serialised, the last call
 * always has the final word.
 */
export function createSerialQueue(): <T>(task: () => Promise<T>) => Promise<T> {
  let tail: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const result = tail.then(task, task);
    // Keep the chain going whether this task succeeds or fails.
    tail = result.catch(() => undefined);
    return result;
  };
}
