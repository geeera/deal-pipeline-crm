import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { type Deal, DealsStore, STAGES } from '../../entities/deal';

/** The same move as dragging a card, for the keyboard, screen readers and small screens. */
@Component({
  selector: 'app-move-deal',
  template: `
    <label for="move-stage">Stage
      <select id="move-stage" #stage (change)="move(stage)">
        @for (option of stages; track option.id) {
          <option [value]="option.id" [selected]="option.id === deal().stage">{{ option.title }}</option>
        }
      </select>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoveDeal {
  private readonly store = inject(DealsStore);
  readonly deal = input.required<Deal>();
  protected readonly stages = STAGES;

  protected move(select: HTMLSelectElement): void {
    const stage = STAGES.find(({ id }) => id === select.value);
    if (stage) this.store.move(this.deal().id, stage.id);
    // A refused move leaves the deal where it was, and the list has to show that.
    select.value = this.store.selected()?.stage ?? this.deal().stage;
  }
}
