import { type CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { type Deal, DealsStore, quietDays, type StageId } from '../../entities/deal';
import { formatPower, formatShortMoney } from '../../shared/format';

/** Touch needs a short hold, otherwise scrolling the board would pick up cards. */
const DRAG_DELAY = { touch: 180, mouse: 0 };

@Component({
  selector: 'app-board',
  imports: [DragDropModule],
  template: `
    <div class="columns" cdkDropListGroup>
      @for (column of store.columns(); track column.stage.id) {
        <section [attr.aria-label]="column.stage.title" [class.won]="column.stage.id === 'won'">
          <h2>{{ column.stage.title }} <span>{{ column.deals.length }}</span></h2>
          <div class="list" cdkDropList [cdkDropListData]="column.stage.id" (cdkDropListDropped)="drop($event)">
            @for (deal of column.deals; track deal.id) {
              <button
                type="button" class="card" cdkDrag [cdkDragData]="deal.id" [cdkDragStartDelay]="dragDelay"
                [class.selected]="deal.id === store.selectedId()" (click)="store.selectedId.set(deal.id)"
              >
                <b>{{ deal.customer }}</b>
                <span>{{ deal.city }}, {{ power(deal) }}</span>
                <span class="foot">
                  <strong>{{ price(deal) }}</strong>
                  @if (quiet(deal); as days) { <em>Quiet for {{ days }} days</em> }
                </span>
              </button>
            } @empty { <p>Drop a deal here</p> }
          </div>
        </section>
      }
    </div>
  `,
  styleUrl: './board.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Board {
  protected readonly store = inject(DealsStore);
  protected readonly dragDelay = DRAG_DELAY;

  protected power = ({ watts }: Deal): string => formatPower(watts);
  protected price = ({ price }: Deal): string => (price === null ? 'No price yet' : formatShortMoney(price));
  protected quiet = (deal: Deal): number | null => quietDays(deal, Date.now());

  protected drop({ item, container, currentIndex }: CdkDragDrop<StageId, StageId, string>): void {
    this.store.move(item.data, container.data, currentIndex);
  }
}
