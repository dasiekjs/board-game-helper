import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {senStore} from '../+state/sen-store';
import {PlayerName} from '../components/player-name';

@Component({
  selector: 'sen-end-screen',
  imports: [PlayerName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './end-screen.html',
})
export class EndScreen {
  protected readonly store = inject(senStore);

  protected readonly winnerSub = computed(() => {
    const round = this.store.round();
    const verb = this.store.winners().length > 1 ? 'wygrywają' : 'wygrywa';
    return `${verb} po ${round} ${round === 1 ? 'rundzie' : 'rundach'}`;
  });
}
