import { computed, inject, Injectable, signal } from '@angular/core';
import { DEALS_STORAGE } from './deals-storage';
import { type Deal, type LossReason, STAGES, type StageId } from './model';
import { addNote, dealsInStage, forecast, loseDeal, moveDeal, PipelineError, setPrice } from './pipeline';
import { createSampleDeals } from './sample-deals';

export interface Notice {
  readonly text: string;
  readonly isError: boolean;
  /** State to return to, when the change can be undone. */
  readonly before: readonly Deal[] | null;
}

@Injectable({ providedIn: 'root' })
export class DealsStore {
  private readonly storage = inject(DEALS_STORAGE);
  private readonly deals = signal<readonly Deal[]>(this.storage.load() ?? createSampleDeals(Date.now()));

  readonly selectedId = signal<string | null>(null);
  readonly notice = signal<Notice | null>(null);
  readonly selected = computed(() => this.deals().find(({ id }) => id === this.selectedId()) ?? null);
  readonly columns = computed(() => STAGES.map((stage) => ({ stage, deals: dealsInStage(this.deals(), stage.id) })));
  readonly forecast = computed(() => forecast(this.deals()));
  readonly lostCount = computed(() => this.deals().filter(({ lostBecause }) => lostBecause !== null).length);

  move(id: string, stage: StageId, index = 0): void {
    this.apply((deals) => moveDeal(deals, id, stage, index, Date.now()));
  }

  lose(id: string, reason: LossReason): void {
    this.apply((deals) => loseDeal(deals, id, reason, Date.now()), `Marked as lost: ${reason.toLowerCase()}.`);
    this.selectedId.set(null);
  }

  addNote(id: string, note: string): boolean {
    return this.apply((deals) => addNote(deals, id, note, Date.now()));
  }

  setPrice(id: string, price: number): boolean {
    return this.apply((deals) => setPrice(deals, id, price, Date.now()));
  }

  undo(): void {
    const before = this.notice()?.before;
    if (before) this.commit(before);
    this.notice.set(null);
  }

  reset(): void {
    const before = this.deals();
    this.commit(createSampleDeals(Date.now()));
    this.selectedId.set(null);
    this.notice.set({ text: 'The sample deals are back.', isError: false, before });
  }

  private apply(change: (deals: readonly Deal[]) => readonly Deal[], message?: string): boolean {
    const before = this.deals();
    try {
      this.commit(change(before));
      this.notice.set(message ? { text: message, isError: false, before } : null);
      return true;
    } catch (error) {
      if (!(error instanceof PipelineError)) throw error;
      this.notice.set({ text: error.message, isError: true, before: null });
      return false;
    }
  }

  private commit(deals: readonly Deal[]): void {
    this.deals.set(deals);
    this.storage.save(deals);
  }
}
