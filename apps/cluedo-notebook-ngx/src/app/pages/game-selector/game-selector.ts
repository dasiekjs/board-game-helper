import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {LucideFlaskConical, LucideSearchAlert, LucideSword} from '@lucide/angular';

interface GameTile {
  id: 'classic' | 'junior';
  path: string;
  title: string;
  subtitle?: string;
}

@Component({
  selector: 'clu-game-selector',
  imports: [RouterLink, TranslocoPipe, LucideSearchAlert, LucideSword, LucideFlaskConical],
  templateUrl: './game-selector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './game-selector.css',
})
export class GameSelector {
  protected readonly games: GameTile[] = [
    {id: 'classic', path: '/classic', title: 'game-selector.games.classic.title'},
    {
      id: 'junior',
      path: '/junior',
      title: 'game-selector.games.junior.title',
      subtitle: 'game-selector.games.junior.subtitle',
    },
  ];

  protected readonly version = process.env.APP_VERSION;
}
