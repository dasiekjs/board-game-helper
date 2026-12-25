import {ActivatedRouteSnapshot, Route} from '@angular/router';
import {inject} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {tap} from "rxjs";
import {AppRoot} from "./pages/app-root/app-root";
import {Notebook} from "./pages/notebook/notebook";
import {cluedoStore} from "./+state/store";
import {getGameDefinitionUrl} from "./utils/get-game-definition-url";
import {GameDefinition} from "./models/game-definition";
import {GameSelector} from "./pages/game-selector/game-selector";
import {JuniorNotebook} from "./pages/junior-notebook/junior-notebook";
import {juniorStore} from "./+state/junior-store";
import {JuniorGameDefinition} from "./models/junior-game-definition";

export const appRoutes: Route[] = [
  {
    path: '',
    component: AppRoot,
    children: [
      {
        path: '',
        component: GameSelector,
        title: 'page-titles.game-selector',
        pathMatch: 'full'
      },
      {
        path: 'junior',
        component: JuniorNotebook,
        title: 'page-titles.junior',
        resolve: {
          gameDefinition: () => {
            const httpClient = inject(HttpClient);
            const store = inject(juniorStore);

            return httpClient.get<JuniorGameDefinition>(getGameDefinitionUrl('junior'))
              .pipe(
                tap((definition) => store.loadDefinition(definition))
              );
          }
        }
      },
      {
        path: ':gameDefinition',
        component: Notebook,
        title: (route: ActivatedRouteSnapshot) => `page-titles.${route.params['gameDefinition']}`,
        resolve: {
          gameDefinition: (route: ActivatedRouteSnapshot) => {
            console.log(route.params['gameDefinition']);
            const httpClient = inject(HttpClient);
            const store = inject(cluedoStore);

            return httpClient.get<GameDefinition>(getGameDefinitionUrl(route.params['gameDefinition']))
              .pipe(
                tap((definition) => {
                  store.selectGame(route.params['gameDefinition'], definition);
                })
              )
          }
        }
      }
    ]
  },
];
