import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {LucideChessKing} from '@lucide/angular';

/** Names that get a crown — a small easter egg for Olek. */
const ROYAL_NAMES = ['olek'];

export const isRoyalName = (name: string) => ROYAL_NAMES.includes(name.trim().toLocaleLowerCase('pl'));

@Component({
  selector: 'sen-player-name',
  imports: [LucideChessKing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (royal()) {<svg
      lucideChessKing
      size="0.9em"
      [strokeWidth]="2.5"
      aria-hidden="true"
      title="Król"
      data-testid="royal-crown"
      class="mr-[0.25em] inline-block align-[-0.08em]"
    ></svg>}{{ name() }}`,
})
export class PlayerName {
  readonly name = input.required<string>();
  protected readonly royal = computed(() => isRoyalName(this.name()));
}
