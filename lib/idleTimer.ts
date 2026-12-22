/**
 * Calls `onIdle` once after `ms` with no `poke()`. Used by the player to turn
 * the screen dark on its own when a sleep timer runs and nobody touches it.
 */
export interface IdleTimer {
  /** Something happened (a touch): start the countdown again. */
  poke: () => void;
  /** Stop for good. */
  cancel: () => void;
}

export function createIdleTimer(ms: number, onIdle: () => void): IdleTimer {
  let handle: ReturnType<typeof setTimeout> | null = null;
  let done = false;

  const start = () => {
    if (handle) clearTimeout(handle);
    handle = setTimeout(() => {
      handle = null;
      done = true;
      onIdle();
    }, ms);
  };

  start();
  return {
    poke: () => {
      if (!done) start();
    },
    cancel: () => {
      done = true;
      if (handle) clearTimeout(handle);
      handle = null;
    },
  };
}
