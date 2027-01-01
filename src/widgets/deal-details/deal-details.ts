import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { type Activity, DealsStore } from '../../entities/deal';
import { AddNote } from '../../features/add-note';
import { LoseDeal } from '../../features/lose-deal';
import { MoveDeal } from '../../features/move-deal';
import { SetPrice } from '../../features/set-price';
import { formatDay, formatPower } from '../../shared/format';

@Component({
  selector: 'app-deal-details',
  imports: [AddNote, LoseDeal, MoveDeal, SetPrice],
  template: `
    @if (store.selected(); as deal) {
      <aside aria-labelledby="deal-title" animate.enter="enter">
        <header>
          <div>
            <h2 id="deal-title">{{ deal.customer }}</h2>
            <p>{{ deal.city }}, {{ power(deal.watts) }} system</p>
          </div>
          <button type="button" class="quiet" aria-label="Close" (click)="store.selectedId.set(null)">×</button>
        </header>
        <!-- Fields start afresh for each deal, so a half-typed note cannot end up in another one. -->
        @for (item of [deal]; track item.id) {
          <app-move-deal [deal]="item" />
          <app-set-price [deal]="item" />
          <app-add-note [deal]="item" />
          <ol>
            @for (activity of item.activities; track $index) {
              <li><time>{{ day(activity) }}</time>{{ activity.text }}</li>
            }
          </ol>
          <app-lose-deal [deal]="item" />
        }
      </aside>
    }
  `,
  styleUrl: './deal-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealDetails {
  protected readonly store = inject(DealsStore);
  protected readonly power = formatPower;
  protected readonly day = ({ at }: Activity): string => formatDay(at);
}
