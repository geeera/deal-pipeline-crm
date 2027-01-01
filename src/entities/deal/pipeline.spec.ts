import { describe, expect, it } from 'vitest';
import { isDeal } from './deals-storage';
import { DAY, type Deal } from './model';
import { addNote, dealsInStage, forecast, loseDeal, moveDeal, PipelineError, quietDays, setPrice } from './pipeline';
import { createSampleDeals } from './sample-deals';

const NOW = 1_800_000_000_000;
const deal = (id: string, changes: Partial<Deal> = {}): Deal => ({
  id, customer: id, city: 'Kyiv', watts: 5_000, price: 1_000, stage: 'new', lostBecause: null,
  activities: [{ at: NOW, text: 'Created' }], ...changes,
});
const ids = (deals: readonly Deal[]) => deals.map(({ id }) => id).join('');

describe('moveDeal', () => {
  const deals = [deal('a'), deal('x', { stage: 'survey' }), deal('b'), deal('y', { stage: 'survey' }), deal('c')];

  it.each([
    [0, 'axy'],
    [1, 'xay'],
    [2, 'xya'],
    [99, 'xya'],
    [-5, 'axy'],
  ])('puts a deal at position %i of another stage', (index, expected) => {
    const moved = moveDeal(deals, 'a', 'survey', index, NOW);
    expect(ids(dealsInStage(moved, 'survey'))).toBe(expected);
    expect(ids(dealsInStage(moved, 'new'))).toBe('bc');
  });

  it.each([
    ['a', 2, 'bca'],
    ['c', 0, 'cab'],
    ['b', 1, 'abc'],
  ])('reorders %s inside its stage without a history entry', (id, index, expected) => {
    const moved = moveDeal(deals, id, 'new', index, NOW);
    expect(ids(dealsInStage(moved, 'new'))).toBe(expected);
    expect(moved.find((item) => item.id === id)?.activities).toHaveLength(1);
  });

  it('ignores lost deals when it counts positions', () => {
    const withLost = [deal('l', { stage: 'survey', lostBecause: 'No answer' }), ...deals];
    expect(ids(dealsInStage(moveDeal(withLost, 'a', 'survey', 1, NOW), 'survey'))).toBe('xay');
  });

  it('does not let a deal without a price reach the offer', () => {
    const unpriced = [deal('a', { price: null })];
    expect(() => moveDeal(unpriced, 'a', 'offer', 0, NOW)).toThrow(PipelineError);
    expect(() => moveDeal(unpriced, 'a', 'won', 0, NOW)).toThrow(PipelineError);
    expect(moveDeal(unpriced, 'a', 'survey', 0, NOW)[0]?.stage).toBe('survey');
    expect(moveDeal(setPrice(unpriced, 'a', 5, NOW), 'a', 'offer', 0, NOW)[0]?.stage).toBe('offer');
  });

  it('refuses unknown and lost deals', () => {
    expect(() => moveDeal(deals, 'zzz', 'new', 0, NOW)).toThrow('no longer exists');
    expect(() => moveDeal(loseDeal(deals, 'a', 'No answer', NOW), 'a', 'survey', 0, NOW)).toThrow('cannot be moved');
  });
});

describe('forecast', () => {
  it('weighs each stage by its chance of closing and leaves lost deals out', () => {
    const rows = forecast([
      deal('a', { price: 1_000 }),
      deal('b', { stage: 'contract', price: 500 }),
      deal('c', { stage: 'won', price: 70 }),
      deal('d', { price: null }),
      deal('e', { price: 9_999, lostBecause: 'Too expensive' }),
    ]);
    expect(rows.map(({ expected }) => expected)).toEqual([100, 0, 0, 400, 70]);
  });
});

describe('quietDays', () => {
  it('reports a deal only after the limit of its stage', () => {
    expect(quietDays(deal('a'), NOW + 3 * DAY)).toBeNull();
    expect(quietDays(deal('a'), NOW + 4 * DAY)).toBe(4);
    expect(quietDays(deal('a', { stage: 'won' }), NOW + 90 * DAY)).toBeNull();
  });

  it('starts counting again after a note', () => {
    const [noted] = addNote([deal('a')], 'a', 'Called', NOW + 9 * DAY);
    expect(quietDays(noted!, NOW + 10 * DAY)).toBeNull();
  });
});

describe('input checks', () => {
  it.each([0, -5, 1.5, Number.NaN, 1e12])('refuses the price %d', (price) => {
    expect(() => setPrice([deal('a')], 'a', price, NOW)).toThrow(PipelineError);
  });

  it('refuses empty and very long notes', () => {
    expect(() => addNote([deal('a')], 'a', '   ', NOW)).toThrow(PipelineError);
    expect(() => addNote([deal('a')], 'a', 'x'.repeat(501), NOW)).toThrow(PipelineError);
  });

  it('accepts its own saved data and refuses damaged data', () => {
    const saved: unknown[] = JSON.parse(JSON.stringify(createSampleDeals(NOW)));
    expect(saved.every(isDeal)).toBe(true);
    const [first] = saved as Record<string, unknown>[];
    for (const damage of [{ stage: 'gone' }, { price: '5' }, { activities: [] }, { lostBecause: 'Aliens' }]) {
      expect(isDeal({ ...first, ...damage })).toBe(false);
    }
  });
});
