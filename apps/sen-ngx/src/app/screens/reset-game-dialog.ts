import {afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, output, viewChild} from '@angular/core';
import {senStore} from '../+state/sen-store';

@Component({
  selector: 'sen-reset-game-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed inset-0 z-10 flex flex-col justify-end bg-[rgba(6,14,23,0.74)]',
    '(document:keydown.escape)': 'closed.emit()',
  },
  template: `
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="reset-title"
      aria-describedby="reset-description"
      class="mx-auto box-border flex w-full max-w-[460px] flex-col gap-3 rounded-t-[28px] bg-dawn px-6 py-7 text-night"
    >
      <h2 id="reset-title" class="m-0 font-display text-[44px] leading-none font-semibold">Resetować grę?</h2>
      <p id="reset-description" class="mt-0 mb-2 text-xl">
        Wyniki wszystkich graczy przepadną i wrócicie do wpisywania graczy. Tego nie da się cofnąć.
      </p>
      <button
        type="button"
        (click)="store.resetGame()"
        class="h-16 cursor-pointer rounded-2xl bg-alert text-[22px] font-extrabold text-white"
      >
        Tak, resetuj grę
      </button>
      <button
        #cancelButton
        type="button"
        (click)="closed.emit()"
        class="h-13 cursor-pointer rounded-2xl text-[19px] font-bold text-night"
      >
        Nie, gramy dalej
      </button>
    </div>
  `,
})
export class ResetGameDialog {
  protected readonly store = inject(senStore);
  readonly closed = output();

  private readonly cancelButton = viewChild.required<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    // destructive action: start on the safe option
    afterNextRender(() => this.cancelButton().nativeElement.focus());
  }
}
