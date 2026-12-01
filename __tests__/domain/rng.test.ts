import { shuffle } from '@/src/domain/rng';

describe('shuffle', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f'];
  it('is stable for a seed and keeps every item', () => {
    expect(shuffle(items, 'laconic:2026-12-01')).toEqual(shuffle(items, 'laconic:2026-12-01'));
    expect([...shuffle(items, 'x')].sort()).toEqual(items);
  });
  it('varies with the seed', () => {
    const orders = new Set(['1', '2', '3', '4', '5'].map((s) => shuffle(items, s).join('')));
    expect(orders.size).toBeGreaterThan(1);
  });
});
