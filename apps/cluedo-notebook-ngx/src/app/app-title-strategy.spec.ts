import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {Title} from '@angular/platform-browser';
import {provideRouter, Router, TitleStrategy} from '@angular/router';
import {expect} from 'vitest';
import {AppTitleStrategy} from './app-title-strategy';
import {getTranslocoModule} from '../test/transloco-testing.module';

@Component({template: ''})
class Empty {}

describe('AppTitleStrategy', () => {
  let router: Router;
  let title: Title;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [getTranslocoModule()],
      providers: [
        provideRouter([
          {path: '', component: Empty, title: 'page-titles.game-selector'},
          {path: 'junior', component: Empty, title: 'page-titles.junior'},
          {path: 'untitled', component: Empty},
          {path: ':game', component: Empty, title: (route) => `page-titles.${route.params['game']}`},
        ]),
        {provide: TitleStrategy, useClass: AppTitleStrategy},
      ],
    });
    router = TestBed.inject(Router);
    title = TestBed.inject(Title);
  });

  it('should use translated route title with app name', async () => {
    await router.navigateByUrl('/');
    expect(title.getTitle()).toEqual('Wybór gry · Notatnik Cluedo');

    await router.navigateByUrl('/classic');
    expect(title.getTitle()).toEqual('Wersja klasyczna · Notatnik Cluedo');

    await router.navigateByUrl('/junior');
    expect(title.getTitle()).toEqual('Junior – Zagadka z laboratorium przyrodniczego · Notatnik Cluedo');
  });

  it('should fall back to app name when route has no title or translation is missing', async () => {
    await router.navigateByUrl('/untitled');
    expect(title.getTitle()).toEqual('Notatnik Cluedo');

    await router.navigateByUrl('/unknown-game');
    expect(title.getTitle()).toEqual('Notatnik Cluedo');
  });
});
