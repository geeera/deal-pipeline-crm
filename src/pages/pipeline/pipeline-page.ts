import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { DealsStore } from '../../entities/deal';
import { Board } from '../../widgets/board';
import { DealDetails } from '../../widgets/deal-details';
import { Forecast } from '../../widgets/forecast';

const NOTICE_DURATION = 7_000;

@Component({
  selector: 'app-pipeline-page',
  imports: [Board, DealDetails, Forecast],
  template: `
    <nav>
      <h1>Sonyah deals</h1>
      <span>Pet project. The company and its customers are made up.</span>
      @if (store.lostCount(); as count) { <span class="lost">{{ count }} lost</span> }
      <button type="button" (click)="store.reset()">Reset the sample</button>
    </nav>
    <app-forecast />
    <main [class.open]="store.selected()"><app-board /><app-deal-details /></main>
    <div class="notice" role="status">
      @if (store.notice(); as notice) {
        <div [class.error]="notice.isError">
          {{ notice.text }}
          @if (notice.before) { <button type="button" (click)="store.undo()">Undo</button> }
        </div>
      }
    </div>
  `,
  styleUrl: './pipeline-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PipelinePage {
  protected readonly store = inject(DealsStore);

  constructor() {
    effect((onCleanup) => {
      if (!this.store.notice()) return;
      const timer = setTimeout(() => this.store.notice.set(null), NOTICE_DURATION);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
