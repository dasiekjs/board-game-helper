import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {senStore} from '../+state/sen-store';
import {DEFAULT_LIMIT, MAX_LIMIT, MIN_LIMIT, WAKE_UP_PENALTY} from '../+state/sen-state.model';

@Component({
  selector: 'sen-setup-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './setup-screen.html',
})
export class SetupScreen {
  protected readonly store = inject(senStore);
  protected readonly penalty = WAKE_UP_PENALTY;
  protected readonly minLimit = MIN_LIMIT;
  protected readonly maxLimit = MAX_LIMIT;

  protected onLimit(input: HTMLInputElement) {
    this.store.setLimit(input.value);
    // keep the field in sync when non-digits were stripped
    input.value = this.store.limit() ? String(this.store.limit()) : '';
  }

  protected onStartPoints(index: number, input: HTMLInputElement) {
    this.store.setStartPoints(index, input.value);
    input.value = this.store.startPoints()[index] ?? '';
  }

  /** An empty field falls back to the default instead of blocking the start. */
  protected onLimitBlur(input: HTMLInputElement) {
    if (!this.store.limit()) {
      this.store.setLimit(String(DEFAULT_LIMIT));
      input.value = String(DEFAULT_LIMIT);
    }
  }
}
