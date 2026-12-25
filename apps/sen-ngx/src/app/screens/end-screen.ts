import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {senStore} from '../+state/sen-store';

@Component({
  selector: 'sen-end-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './end-screen.html',
})
export class EndScreen {
  protected readonly store = inject(senStore);

  protected readonly winner = computed(() => this.store.winners().map((p) => p.name).join(' i '));
  protected readonly winnerSub = computed(() => {
    const round = this.store.round();
    const verb = this.store.winners().length > 1 ? 'wygrywają' : 'wygrywa';
    return `${verb} po ${round} ${round === 1 ? 'rundzie' : 'rundach'}`;
  });
}
