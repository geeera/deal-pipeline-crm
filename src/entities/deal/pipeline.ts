import { type Activity, DAY, type Deal, findStage, type LossReason, STAGES, type StageId } from './model';

export class PipelineError extends Error {
  override readonly name = 'PipelineError';
}

const NOTE_LIMIT = 500;
const PRICE_LIMIT = 100_000_000;
const stageOrder = (id: StageId): number => STAGES.findIndex((stage) => stage.id === id);

function requireDeal(deals: readonly Deal[], id: string): Deal {
  const deal = deals.find((item) => item.id === id);
  if (!deal) throw new PipelineError('This deal no longer exists.');
  return deal;
}

const withActivity = (deal: Deal, activity: Activity, changes: Partial<Deal> = {}): Deal => ({
  ...deal, ...changes, activities: [activity, ...deal.activities],
});

export const dealsInStage = (deals: readonly Deal[], stage: StageId): Deal[] =>
  deals.filter((deal) => deal.stage === stage && deal.lostBecause === null);

/** Puts a deal at a position inside a stage. The order of the array is the order on the board. */
export function moveDeal(deals: readonly Deal[], id: string, stage: StageId, index: number, now: number): Deal[] {
  const deal = requireDeal(deals, id);
  if (deal.lostBecause !== null) throw new PipelineError('A lost deal cannot be moved.');
  if (deal.price === null && stageOrder(stage) >= stageOrder('offer')) {
    throw new PipelineError(`Set a price before you move ${deal.customer} to "${findStage(stage).title}".`);
  }
  const moved =
    deal.stage === stage ? deal : withActivity(deal, { at: now, text: `Moved to ${findStage(stage).title}` }, { stage });
  const others = deals.filter((item) => item.id !== id);
  const column = dealsInStage(others, stage);
  const next = column[Math.max(0, index)];
  const position = next ? others.indexOf(next) : others.length;
  return others.toSpliced(position, 0, moved);
}

function update(deals: readonly Deal[], id: string, change: (deal: Deal) => Deal): Deal[] {
  requireDeal(deals, id);
  return deals.map((deal) => (deal.id === id ? change(deal) : deal));
}

export const loseDeal = (deals: readonly Deal[], id: string, reason: LossReason, now: number): Deal[] =>
  update(deals, id, (deal) => withActivity(deal, { at: now, text: `Lost: ${reason.toLowerCase()}` }, { lostBecause: reason }));

export function addNote(deals: readonly Deal[], id: string, note: string, now: number): Deal[] {
  const text = note.trim();
  if (text === '' || text.length > NOTE_LIMIT) throw new PipelineError(`A note needs 1 to ${NOTE_LIMIT} characters.`);
  return update(deals, id, (deal) => withActivity(deal, { at: now, text }));
}

export function setPrice(deals: readonly Deal[], id: string, price: number, now: number): Deal[] {
  if (!Number.isSafeInteger(price) || price <= 0 || price > PRICE_LIMIT) {
    throw new PipelineError('The price must be a whole number above zero.');
  }
  return update(deals, id, (deal) => withActivity(deal, { at: now, text: `Price set to ${price.toLocaleString('en-US')} UAH` }, { price }));
}

export interface StageForecast {
  readonly stage: StageId;
  readonly total: number;
  readonly expected: number;
}

/** Expected money is the price multiplied by the chance of closing at that stage. */
export function forecast(deals: readonly Deal[]): StageForecast[] {
  return STAGES.map(({ id, probability }) => {
    const total = dealsInStage(deals, id).reduce((sum, { price }) => sum + (price ?? 0), 0);
    return { stage: id, total, expected: Math.round((total * probability) / 100) };
  });
}

/** Days without any activity when that is longer than the stage allows, otherwise null. */
export function quietDays(deal: Deal, now: number): number | null {
  const limit = findStage(deal.stage).quietDays;
  const last = deal.activities[0];
  if (limit === null || !last || deal.lostBecause !== null) return null;
  const days = Math.floor((now - last.at) / DAY);
  return days > limit ? days : null;
}
