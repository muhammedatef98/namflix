/**
 * "Tomorrow list" — write tomorrow's to-dos before bed.
 *
 * Basis: Scullin, Krueger, Ballard, Pruett & Bliwise (2018), J. Exp. Psychol.
 * Gen. 147(1):139–146 — in a polysomnography study, writing a specific to-do
 * list for 5 minutes at bedtime shortened time to fall asleep compared with
 * writing about tasks already completed. Kept on-device only.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'namflix.todo.list';
export const MAX_ITEMS = 8;
export const MAX_ITEM_LENGTH = 120;

export interface TodoList {
  /** ISO time the list was last written. */
  writtenAt: string;
  items: string[];
}

/** Trim, drop empties, cap count and length — never trust stored or typed text. */
export function cleanItems(items: readonly string[]): string[] {
  return items
    .map((s) => s.replace(/\s+/g, ' ').trim().slice(0, MAX_ITEM_LENGTH))
    .filter((s) => s.length > 0)
    .slice(0, MAX_ITEMS);
}

export async function loadTodo(): Promise<TodoList | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TodoList>;
    if (!Array.isArray(parsed.items) || typeof parsed.writtenAt !== 'string') return null;
    return { writtenAt: parsed.writtenAt, items: cleanItems(parsed.items.filter((x) => typeof x === 'string')) };
  } catch {
    return null;
  }
}

export async function saveTodo(items: readonly string[], now: Date = new Date()): Promise<TodoList> {
  const list: TodoList = { writtenAt: now.toISOString(), items: cleanItems(items) };
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
  return list;
}
