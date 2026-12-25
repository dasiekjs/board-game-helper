import {Route} from '@angular/router';
import {stageGuard} from './stage.guard';
import {SetupScreen} from './screens/setup-screen';
import {RoundScreen} from './screens/round-screen';
import {WakeUpDialog} from './screens/wake-up-dialog';
import {ScoresScreen} from './screens/scores-screen';
import {EndScreen} from './screens/end-screen';

const title = (page: string) => `${page} – Licznik kruków`;

export const appRoutes: Route[] = [
  {path: '', pathMatch: 'full', component: SetupScreen, canActivate: [stageGuard], title: title('Gracze')},
  {
    path: 'runda',
    component: RoundScreen,
    canActivate: [stageGuard],
    title: title('Runda'),
    children: [{path: 'pobudka', component: WakeUpDialog, title: title('Pobudka!')}],
  },
  {path: 'punkty', component: ScoresScreen, canActivate: [stageGuard], title: title('Punkty')},
  {path: 'koniec', component: EndScreen, canActivate: [stageGuard], title: title('Koniec gry')},
  {path: '**', redirectTo: ''},
];
