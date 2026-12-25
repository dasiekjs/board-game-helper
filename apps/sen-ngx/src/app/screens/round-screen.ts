import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {senStore} from '../+state/sen-store';

@Component({
  selector: 'sen-round-screen',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './round-screen.html',
})
export class RoundScreen {
  protected readonly store = inject(senStore);

  protected readonly players = computed(() =>
    this.store.activePlayers().map(({player, index}) => ({
      index,
      name: player.name,
      total: player.total,
      last: player.last === null ? '' : `+${player.last}`,
      fill: `${Math.min(100, (player.total / this.store.limit()) * 100)}%`,
    })),
  );
}
