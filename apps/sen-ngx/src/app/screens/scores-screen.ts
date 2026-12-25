import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {senStore} from '../+state/sen-store';

@Component({
  selector: 'sen-scores-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scores-screen.html',
})
export class ScoresScreen {
  protected readonly store = inject(senStore);

  protected readonly title = computed(() => (this.store.callerName() ? 'Pobudka!' : 'Koniec kart'));
  protected readonly subtitle = computed(() => {
    const caller = this.store.callerName();
    const round = `Runda ${this.store.round()}`;
    return caller ? `${round}, woła ${caller}. Wpisz kruki.` : `${round}, nikt nie wołał. Wpisz kruki.`;
  });

  protected readonly rows = computed(() =>
    this.store.scoreRows().map((r) => {
      const notes: string[] = [];
      if (r.fine) notes.push(`+${r.fine} kary`);
      if (r.value !== null && r.total >= this.store.limit()) notes.push('odpada');
      return {
        index: r.index,
        name: r.player.name,
        value: this.store.points()[r.index] ?? '',
        sum: r.value === null ? `Dotąd ${r.player.total}` : `${r.player.total} → ${r.total}`,
        note: notes.join(', '),
      };
    }),
  );

  protected onPoints(index: number, input: HTMLInputElement) {
    this.store.setPoints(index, input.value);
    // keep the field in sync when non-digits were stripped
    input.value = this.store.points()[index] ?? '';
  }
}
