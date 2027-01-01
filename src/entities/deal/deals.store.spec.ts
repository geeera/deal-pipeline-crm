import '@angular/compiler';
import { createEnvironmentInjector, type EnvironmentInjector, Injector } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEALS_STORAGE } from './deals-storage';
import { DealsStore } from './deals.store';

const save = vi.fn();
let store: DealsStore;
const column = (id: string) => store.columns().find(({ stage }) => stage.id === id)!.deals;

beforeEach(() => {
  save.mockClear();
  const injector = createEnvironmentInjector(
    [DealsStore, { provide: DEALS_STORAGE, useValue: { load: () => null, save } }],
    Injector.NULL as EnvironmentInjector,
  );
  store = injector.get(DealsStore);
});

describe('DealsStore', () => {
  it('saves every accepted change', () => {
    store.move('deal-1', 'survey');
    expect(column('survey')[0]?.id).toBe('deal-1');
    expect(save).toHaveBeenCalledOnce();
  });

  it('explains a refused move and changes nothing', () => {
    store.move('deal-1', 'contract');
    expect(store.notice()).toMatchObject({ isError: true, text: expect.stringContaining('Set a price') });
    expect(column('new')[0]?.id).toBe('deal-1');
    expect(save).not.toHaveBeenCalled();
  });

  it('brings a lost deal back to its place on undo', () => {
    const before = column('offer').map(({ id }) => id);
    store.lose('deal-7', 'Too expensive');
    expect(column('offer')).toHaveLength(2);
    expect(store.lostCount()).toBe(1);
    store.undo();
    expect(column('offer').map(({ id }) => id)).toEqual(before);
    expect(store.notice()).toBeNull();
  });
});
