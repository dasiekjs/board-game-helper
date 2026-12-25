import {afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, viewChild} from '@angular/core';
import {senStore} from '../+state/sen-store';
import {PlayerName} from '../components/player-name';
import {SenGame} from '../+state/sen-state.model';

@Component({
  selector: 'sen-restore-dialog',
  imports: [PlayerName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {class: 'fixed inset-0 z-20 flex flex-col justify-end bg-[rgba(6,14,23,0.74)]'},
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="restore-title"
      aria-describedby="restore-summary"
      class="mx-auto box-border flex w-full max-w-[460px] flex-col gap-3 rounded-t-[28px] bg-dawn px-6 py-7 text-night"
    >
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M44 6 A28 28 0 1 0 58 44 A24 24 0 0 1 44 6 Z" fill="#14283C"></path>
      </svg>
      <h2 id="restore-title" class="m-0 font-display text-[44px] leading-none font-semibold">Śniliście już?</h2>
      <div id="restore-summary" class="flex flex-col gap-1">
        <p class="m-0 text-xl font-bold">{{ heading() }}</p>
        @if (players().length) {
          <ul class="m-0 flex list-none flex-col p-0">
            @for (p of players(); track p.name) {
              <li class="flex justify-between border-b border-dusk/30 py-1.5 text-lg">
                <span [class.line-through]="p.out"><sen-player-name [name]="p.name" /></span>
                <span class="font-extrabold tabular-nums">{{ p.total }}</span>
              </li>
            }
          </ul>
        } @else {
          <p class="m-0 text-lg">
            @for (name of names(); track $index; let last = $last) {<sen-player-name [name]="name" />@if (!last) {<span>, </span>}}
          </p>
        }
      </div>
      <button
        #restoreButton
        type="button"
        (click)="store.restoreSavedGame()"
        class="mt-2 h-16 cursor-pointer rounded-2xl bg-night text-[22px] font-extrabold text-white"
      >
        Tak, wracamy do gry
      </button>
      <button type="button" (click)="store.discardSavedGame()" class="h-13 cursor-pointer rounded-2xl text-[19px] font-bold text-night">
        Nie, zaczynamy od nowa
      </button>
    </div>
  `,
})
export class RestoreDialog {
  protected readonly store = inject(senStore);
  readonly game = input.required<SenGame>();

  private readonly restoreButton = viewChild.required<ElementRef<HTMLButtonElement>>('restoreButton');

  protected readonly heading = computed(() => {
    const g = this.game();
    switch (g.stage) {
      case 'setup':
        return 'Masz wpisanych graczy:';
      case 'end':
        return `Gra do ${g.limit} skończona po ${g.round} ${g.round === 1 ? 'rundzie' : 'rundach'}.`;
      default:
        return `Gra do ${g.limit} trwa, runda ${g.round}.`;
    }
  });
  protected readonly players = computed(() =>
    this.game().stage === 'setup'
      ? []
      : this.game().players.map((p) => ({name: p.name, total: p.total, out: p.outRound > 0})),
  );
  protected readonly names = computed(() => this.game().names.map((n) => n.trim()).filter(Boolean));

  constructor() {
    afterNextRender(() => this.restoreButton().nativeElement.focus());
  }
}
