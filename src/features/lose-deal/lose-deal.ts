import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { type Deal, DealsStore, LOSS_REASONS } from '../../entities/deal';

/** A deal cannot be lost without a reason: the reasons are what the owner learns from. */
@Component({
  selector: 'app-lose-deal',
  template: `
    @if (isAsking()) {
      <p>Why was it lost?</p>
      <div>
        @for (reason of reasons; track reason) {
          <button type="button" class="quiet" (click)="store.lose(deal().id, reason)">{{ reason }}</button>
        }
      </div>
    } @else {
      <button type="button" class="quiet" (click)="isAsking.set(true)">Mark as lost</button>
    }
  `,
  styles: `
    p { margin-bottom: 8px; font-weight: 650; }
    div { display: flex; flex-wrap: wrap; gap: 8px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoseDeal {
  protected readonly store = inject(DealsStore);
  protected readonly reasons = LOSS_REASONS;
  protected readonly isAsking = signal(false);
  readonly deal = input.required<Deal>();
}
