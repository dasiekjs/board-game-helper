import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {senStore} from './+state/sen-store';
import {RestoreDialog} from './screens/restore-dialog';

@Component({
  selector: 'sen-root',
  imports: [RouterOutlet, RestoreDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {class: 'relative block min-h-dvh'},
  template: `
    <router-outlet />
    @if (store.savedGame(); as saved) {
      <sen-restore-dialog [game]="saved" />
    }
  `,
})
export class App {
  protected readonly store = inject(senStore);
}
