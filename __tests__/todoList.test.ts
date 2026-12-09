import { cleanItems, MAX_ITEMS, MAX_ITEM_LENGTH } from '@/lib/todoList';

describe('cleanItems', () => {
  test('trims, collapses spaces and drops empty lines', () => {
    expect(cleanItems(['  call  mum ', '', '   ', 'pay rent'])).toEqual(['call mum', 'pay rent']);
  });

  test('caps the number of items and their length', () => {
    const many = Array.from({ length: MAX_ITEMS + 3 }, (_, i) => `task ${i}`);
    expect(cleanItems(many)).toHaveLength(MAX_ITEMS);
    expect(cleanItems(['x'.repeat(500)])[0]).toHaveLength(MAX_ITEM_LENGTH);
  });
});
