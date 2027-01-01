import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { type Deal, DealsStore } from '../../entities/deal';

@Component({
  selector: 'app-add-note',
  template: `
    <label for="note">New note <input id="note" #note maxlength="500" autocomplete="off" (keydown.enter)="add(note)" /></label>
    <button type="button" (click)="add(note)">Add</button>
  `,
  styles: `:host { display: flex; gap: 8px; align-items: end; } label { flex: 1; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddNote {
  private readonly store = inject(DealsStore);
  readonly deal = input.required<Deal>();

  protected add(field: HTMLInputElement): void {
    if (this.store.addNote(this.deal().id, field.value)) field.value = '';
  }
}
