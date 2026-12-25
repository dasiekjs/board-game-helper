import {afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, viewChild} from '@angular/core';
import {senStore} from '../+state/sen-store';
import {PlayerName} from '../components/player-name';

@Component({
  selector: 'sen-wake-up-dialog',
  imports: [PlayerName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed inset-0 z-10 flex flex-col justify-end bg-[rgba(6,14,23,0.74)]',
    '(document:keydown.escape)': 'store.backToRound()',
  },
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wake-up-title"
      class="mx-auto box-border flex w-full max-w-[460px] flex-col gap-3 rounded-t-[28px] bg-dawn px-6 py-7 text-night"
    >
      <svg viewBox="0 0 342 96" aria-hidden="true" class="block h-auto w-full">
        <path d="M107 96 A64 64 0 0 1 235 96 Z" fill="#FFB23E"></path>
        <path d="M171 6 V20 M96 38 L108 47 M246 38 L234 47 M70 80 L86 83 M272 80 L256 83" stroke="#FFB23E" stroke-width="6" stroke-linecap="round"></path>
        <path d="M0 93 H342 V96 H0 Z" fill="#14283C"></path>
      </svg>
      <h2 id="wake-up-title" class="mt-1 mb-0 font-display text-[44px] leading-none font-semibold">Pobudka!</h2>
      <p class="mt-0 mb-2 text-xl">Rundę kończy <strong><sen-player-name [name]="store.callerName()" /></strong>. Zgadza się?</p>
      <button
        type="button"
        #confirmButton
        (click)="store.confirmWakeUp()"
        class="h-16 cursor-pointer rounded-2xl bg-night text-[22px] font-extrabold text-white"
      >
        Tak, liczymy kruki
      </button>
      <button type="button" (click)="store.backToRound()" class="h-13 cursor-pointer rounded-2xl text-[19px] font-bold text-night">
        Nie, gramy dalej
      </button>
    </div>
  `,
})
export class WakeUpDialog {
  protected readonly store = inject(senStore);
  private readonly confirmButton = viewChild.required<ElementRef<HTMLButtonElement>>('confirmButton');

  constructor() {
    afterNextRender(() => this.confirmButton().nativeElement.focus());
  }
}
