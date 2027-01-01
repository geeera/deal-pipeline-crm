import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { type Deal, DealsStore } from '../../entities/deal';

@Component({
  selector: 'app-set-price',
  template: `
    <label for="price">Price, UAH
      <input id="price" #price inputmode="numeric" autocomplete="off" [value]="deal().price ?? ''" (keydown.enter)="save(price.value)" />
    </label>
    <button type="button" class="quiet" (click)="save(price.value)">Save</button>
  `,
  styles: `:host { display: flex; gap: 8px; align-items: end; } label { flex: 1; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetPrice {
  private readonly store = inject(DealsStore);
  readonly deal = input.required<Deal>();

  protected save(text: string): void {
    const digits = text.replace(/[\s,]/g, '');
    this.store.setPrice(this.deal().id, /^\d+$/.test(digits) ? Number(digits) : Number.NaN);
  }
}
