import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {senStore} from '../+state/sen-store';
import {PlayerName} from '../components/player-name';
import {ResetGameDialog} from './reset-game-dialog';

@Component({
  selector: 'sen-round-screen',
  imports: [PlayerName, ResetGameDialog, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './round-screen.html',
})
export class RoundScreen {
  protected readonly store = inject(senStore);
  protected readonly confirmingReset = signal(false);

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
