export const STAGES = [
  { id: 'new', title: 'New', probability: 10, quietDays: 3 },
  { id: 'survey', title: 'Roof survey', probability: 30, quietDays: 7 },
  { id: 'offer', title: 'Offer sent', probability: 50, quietDays: 5 },
  { id: 'contract', title: 'Contract', probability: 80, quietDays: 10 },
  { id: 'won', title: 'Won', probability: 100, quietDays: null },
] as const;

export type StageId = (typeof STAGES)[number]['id'];
export type Stage = (typeof STAGES)[number];

export const LOSS_REASONS = ['Too expensive', 'Chose a competitor', 'Roof is not suitable', 'No answer'] as const;
export type LossReason = (typeof LOSS_REASONS)[number];

export interface Activity {
  readonly at: number;
  readonly text: string;
}

export interface Deal {
  readonly id: string;
  readonly customer: string;
  readonly city: string;
  /** Power of the system in watts, an integer like all the amounts here. */
  readonly watts: number;
  /** Price in whole hryvnias, or null until the roof has been measured. */
  readonly price: number | null;
  readonly stage: StageId;
  readonly lostBecause: LossReason | null;
  /** Newest first. */
  readonly activities: readonly Activity[];
}

export const DAY = 86_400_000;

export const findStage = (id: StageId): Stage => STAGES.find((stage) => stage.id === id) ?? STAGES[0];
