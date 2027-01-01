import { InjectionToken } from '@angular/core';
import { type Deal, LOSS_REASONS, STAGES } from './model';

export interface DealsStorage {
  load(): readonly Deal[] | null;
  save(deals: readonly Deal[]): void;
}

const KEY = 'deal-pipeline/v1';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isActivity = (value: unknown): boolean =>
  isRecord(value) && Number.isFinite(value['at']) && typeof value['text'] === 'string';

/** Stored data can be edited by hand or come from an older version, so it is checked like any other input. */
export function isDeal(value: unknown): value is Deal {
  return (
    isRecord(value) &&
    ['id', 'customer', 'city'].every((key) => typeof value[key] === 'string') &&
    Number.isSafeInteger(value['watts']) &&
    (value['price'] === null || Number.isSafeInteger(value['price'])) &&
    STAGES.some(({ id }) => id === value['stage']) &&
    (value['lostBecause'] === null || LOSS_REASONS.some((reason) => reason === value['lostBecause'])) &&
    Array.isArray(value['activities']) && value['activities'].length > 0 && value['activities'].every(isActivity)
  );
}

export class BrowserDealsStorage implements DealsStorage {
  load(): readonly Deal[] | null {
    try {
      const text = localStorage.getItem(KEY);
      const data: unknown = text === null ? null : JSON.parse(text);
      return Array.isArray(data) && data.every(isDeal) ? data : null;
    } catch (error) {
      // Private windows and sandboxed frames have no storage; the board still works without it.
      console.info('Saved deals are not available', error);
      return null;
    }
  }

  save(deals: readonly Deal[]): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(deals));
    } catch (error) {
      console.info('Deals were not saved', error);
    }
  }
}

export const DEALS_STORAGE = new InjectionToken<DealsStorage>('DEALS_STORAGE', {
  providedIn: 'root', factory: () => new BrowserDealsStorage(),
});
