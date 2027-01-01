import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DealsStore, findStage } from '../../entities/deal';
import { formatMoney, formatShortMoney } from '../../shared/format';

/** One bar per stage: the outline is all the money in the stage, the fill is the part we expect to get. */
@Component({
  selector: 'app-forecast',
  template: `
    <div class="sum">
      <strong>{{ expected() }}</strong>
      <span>expected from open deals, out of {{ total() }}</span>
    </div>
    <div class="bars">
      @for (bar of bars(); track bar.stage) {
        <div class="bar" [style.flex-grow]="bar.weight">
          <div class="track"><i [style.width.%]="bar.probability"></i></div>
          <span>{{ bar.title }}<b>{{ bar.total }}</b></span>
        </div>
      }
    </div>
  `,
  styleUrl: './forecast.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forecast {
  private readonly store = inject(DealsStore);
  private readonly open = computed(() => this.store.forecast().filter(({ stage }) => stage !== 'won'));
  protected readonly expected = computed(() => formatMoney(this.open().reduce((sum, { expected }) => sum + expected, 0)));
  protected readonly total = computed(() => formatMoney(this.open().reduce((sum, { total }) => sum + total, 0)));
  protected readonly bars = computed(() => {
    const rows = this.store.forecast().filter(({ total }) => total > 0);
    const all = rows.reduce((sum, { total }) => sum + total, 0);
    return rows.map(({ stage, total }) => {
      const { title, probability } = findStage(stage);
      return { stage, title, probability, total: formatShortMoney(total), weight: total / all };
    });
  });
}
