import { readFileSync, existsSync } from 'fs';
import { isValidLifetimeCode, normalizeCode } from '@/lib/redeemCodes';
import { LEGACY_CODES, BATCH_2026_12 } from '@/lib/redeemCodes.data';

const PRIVATE_LIST = `${process.env.HOME}/Desktop/namflix/private/lifetime-codes.txt`;

describe('lifetime redeem codes', () => {
  test('ships 1065 unique digests and no plaintext', () => {
    const all = [...LEGACY_CODES, ...BATCH_2026_12];
    expect(BATCH_2026_12).toHaveLength(1000);
    expect(new Set(all).size).toBe(all.length);
    expect(all.every((d) => /^[0-9a-f]{16}$/.test(d))).toBe(true);
  });

  test('rejects noise and near-misses', () => {
    expect(isValidLifetimeCode('')).toBe(false);
    expect(isValidLifetimeCode('NAMFLIX')).toBe(false);
    expect(isValidLifetimeCode('NAMFLIX-AAAA-AAAA')).toBe(false);
  });

  test('normalises case, spaces and dashes', () => {
    expect(normalizeCode(' namflix-ab2c dE9f ')).toBe('NAMFLIXAB2CDE9F');
  });

  // Runs only on the owner's machine, where the private list exists.
  (existsSync(PRIVATE_LIST) ? test : test.skip)('every code in the private list redeems', () => {
    const codes = readFileSync(PRIVATE_LIST, 'utf8').trim().split('\n');
    expect(codes).toHaveLength(1000);
    expect(codes.every(isValidLifetimeCode)).toBe(true);
    expect(isValidLifetimeCode(codes[0].toLowerCase().replace(/-/g, ' '))).toBe(true);
  });
});
