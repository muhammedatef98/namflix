import { setClockFormat } from '@/lib/timeFormat';
import { sleepEfficiency, efficiencyBand, averageEfficiency } from '@/lib/sleepDiary';
import { caffeineCutoff, CAFFEINE_MARGIN_H } from '@/lib/caffeine';
import { PACES } from '@/lib/breathPace';
import { formatClock, formatHour, formatDuration, arNum } from '@/lib/clock';

describe('clock formatting', () => {
  beforeEach(() => setClockFormat('12'));

  it('uses a 24-hour clock when chosen', async () => {
    await setClockFormat('24');
    expect(formatClock(23 * 60 + 30, false)).toBe('23:30');
    expect(formatClock(7 * 60 + 5, true)).toBe('07:05');
    expect(formatHour(0, false)).toBe('00:00');
  });

  it('formats minute-of-day in both languages and wraps midnight', () => {
    expect(formatClock(23 * 60 + 30, false)).toBe('11:30 PM');
    expect(formatClock(-30, false)).toBe('11:30 PM');
    expect(formatClock(7 * 60, true)).toBe('7:00 ص');
  });

  it('formats whole hours and durations', () => {
    expect(formatHour(0, false)).toBe('12 AM');
    expect(formatHour(23, true)).toBe('11 م');
    expect(formatDuration(440, false)).toBe('7h 20m');
    expect(formatDuration(440, true)).toBe('7 س 20 د');
    expect(formatDuration(480, false)).toBe('8h');
    expect(formatDuration(480, true)).toBe('8 س');
    expect(arNum(':05')).toBe(':05');
  });
});

const at = (h: number, m = 0) => h * 60 + m;

describe('sleepEfficiency', () => {
  it('computes time in bed across midnight', () => {
    // 23:00 → 07:00 is 8h in bed
    const r = sleepEfficiency({ bedMin: at(23), wakeMin: at(7), latencyMin: 0, awakeMin: 0 });
    expect(r.tib).toBe(480);
    expect(r.tst).toBe(480);
    expect(r.se).toBe(100);
  });

  it('subtracts latency and night waking from time asleep', () => {
    // 8h in bed, 30 min to fall asleep, 30 min awake → 7h asleep = 87.5% → 88
    const r = sleepEfficiency({ bedMin: at(23), wakeMin: at(7), latencyMin: 30, awakeMin: 30 });
    expect(r.tst).toBe(420);
    expect(r.se).toBe(88);
  });

  it('never reports negative sleep', () => {
    const r = sleepEfficiency({ bedMin: at(23), wakeMin: at(0), latencyMin: 90, awakeMin: 90 });
    expect(r.tst).toBe(0);
    expect(r.se).toBe(0);
  });

  it('returns null efficiency when bed and wake are the same moment', () => {
    const r = sleepEfficiency({ bedMin: at(7), wakeMin: at(7), latencyMin: 0, awakeMin: 0 });
    expect(r.tib).toBe(0);
    expect(r.se).toBeNull();
  });
});

describe('efficiencyBand (Spielman thresholds)', () => {
  it('maps efficiency to the window guidance band', () => {
    expect(efficiencyBand(90)).toBe('high');
    expect(efficiencyBand(85)).toBe('high');
    expect(efficiencyBand(84)).toBe('mid');
    expect(efficiencyBand(83)).toBe('mid');
    expect(efficiencyBand(82)).toBe('low');
  });
});

describe('averageEfficiency', () => {
  it('averages the most recent N entries that have an efficiency', () => {
    const entries = [
      { night: 'n1', se: 80 },
      { night: 'n2', se: 90 },
      { night: 'n3', se: null },
    ];
    expect(averageEfficiency(entries, 7)).toBe(85);
  });

  it('returns null with no usable entries', () => {
    expect(averageEfficiency([], 7)).toBeNull();
    expect(averageEfficiency([{ night: 'n1', se: null }], 7)).toBeNull();
  });

  it('only counts the most recent N', () => {
    const entries = [
      { night: 'a', se: 100 },
      { night: 'b', se: 50 },
      { night: 'c', se: 50 },
    ];
    // newest-first: only the first 2 count
    expect(averageEfficiency(entries, 2)).toBe(75);
  });
});

describe('caffeineCutoff', () => {
  it('uses an 8-hour margin before bedtime', () => {
    expect(CAFFEINE_MARGIN_H).toBe(8);
    expect(caffeineCutoff(at(23))).toBe(at(15));
  });

  it('wraps across midnight', () => {
    // asleep at 02:00 → last caffeine 18:00 the evening before
    expect(caffeineCutoff(at(2))).toBe(at(18));
  });
});

describe('breathing paces', () => {
  it('resonant pace is ~6 breaths per minute with no hold', () => {
    const r = PACES.resonant;
    expect(r.hold).toBe(0);
    const cycleSec = (r.inhale + r.hold + r.exhale) / 1000;
    expect(60 / cycleSec).toBeCloseTo(5.45, 1);
  });

  it('4-7-8 keeps its classic ratio', () => {
    expect(PACES['478']).toEqual({ inhale: 4000, hold: 7000, exhale: 8000 });
  });
});
