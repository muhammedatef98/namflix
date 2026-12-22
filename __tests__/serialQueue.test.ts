import { createSerialQueue } from '@/lib/serialQueue';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('serial queue', () => {
  test('a second task waits for the first to finish', async () => {
    const run = createSerialQueue();
    const log: string[] = [];
    let release!: () => void;
    const first = run(async () => {
      log.push('first:start');
      await new Promise<void>((r) => (release = r));
      log.push('first:end');
    });
    const second = run(async () => {
      log.push('second');
    });
    await tick();
    expect(log).toEqual(['first:start']);
    release();
    await Promise.all([first, second]);
    expect(log).toEqual(['first:start', 'first:end', 'second']);
  });

  test('a failed task does not block the next, and the caller still sees the error', async () => {
    const run = createSerialQueue();
    const failed = run(async () => {
      throw new Error('boom');
    });
    await expect(failed).rejects.toThrow('boom');
    await expect(run(async () => 42)).resolves.toBe(42);
  });
});
