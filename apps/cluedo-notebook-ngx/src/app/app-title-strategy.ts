import {DestroyRef, inject, Injectable} from '@angular/core';
import {Title} from '@angular/platform-browser';
import {RouterStateSnapshot, TitleStrategy} from '@angular/router';
import {TranslocoService} from '@jsverse/transloco';
import {combineLatest, map, of, Subject, switchMap} from 'rxjs';

const APP_TITLE_KEY = 'title';

/**
 * Route `title` values are translation keys. The page title becomes
 * "<translated route title> · <app title>", or just the app title when the route has none.
 */
@Injectable()
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);
  private readonly routeTitleKey$ = new Subject<string | undefined>();

  constructor() {
    super();
    const subscription = this.routeTitleKey$
      .pipe(
        switchMap((key) => combineLatest([
          this.transloco.selectTranslate<string>(APP_TITLE_KEY),
          key
            // Transloco returns the key itself when a translation is missing.
            ? this.transloco.selectTranslate<string>(key).pipe(map((value) => value === key ? undefined : value))
            : of(undefined),
        ]))
      )
      .subscribe(([appTitle, pageTitle]) => {
        this.title.setTitle(pageTitle ? `${pageTitle} · ${appTitle}` : appTitle);
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.routeTitleKey$.next(this.buildTitle(snapshot));
  }
}
