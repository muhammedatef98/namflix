/**
 * "How is your sleep?" — Namflix's own five-question weekly check.
 * Not a validated clinical instrument and not a diagnosis: each answer counts
 * how many nights/days in the past week something happened (0–4), giving a
 * 0–20 score. Taken at the start and again after the program to show change.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'namflix.sleepCheck.results';
const MAX_RESULTS = 20;
export const QUESTION_COUNT = 5;
export const MAX_SCORE = QUESTION_COUNT * 4;

export type CheckBand = 'light' | 'moderate' | 'heavy';

export interface CheckResult {
  takenAt: string;
  answers: number[];
  score: number;
}

export function scoreAnswers(answers: readonly number[]): number {
  return answers.reduce((sum, a) => sum + Math.min(4, Math.max(0, Math.round(a))), 0);
}

export function bandFor(score: number): CheckBand {
  if (score <= 5) return 'light';
  if (score <= 11) return 'moderate';
  return 'heavy';
}

export async function loadResults(): Promise<CheckResult[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is CheckResult =>
        typeof r === 'object' && r !== null && typeof r.takenAt === 'string' && typeof r.score === 'number' && Array.isArray(r.answers),
    );
  } catch {
    return [];
  }
}

/** Saves a result; newest first. */
export async function saveResult(answers: readonly number[], now: Date = new Date()): Promise<CheckResult[]> {
  const result: CheckResult = { takenAt: now.toISOString(), answers: [...answers], score: scoreAnswers(answers) };
  const next = [result, ...(await loadResults())].slice(0, MAX_RESULTS);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/** Change from the first result ever taken to the latest (negative = better). */
export function changeSinceFirst(results: readonly CheckResult[]): number | null {
  if (results.length < 2) return null;
  return results[0].score - results[results.length - 1].score;
}
