import {TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {expect} from 'vitest';
import {App} from './app';
import {appRoutes} from './app.routes';
import {LOCAL_STORAGE_KEY} from './+state/sen-store';

const buttonByText = (root: HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.trim() === text) as HTMLButtonElement;

const type = (input: HTMLInputElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event('input'));
};

const render = async (url = '/') => {
  TestBed.configureTestingModule({imports: [App], providers: [provideRouter(appRoutes)]});
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const step = async (action: () => void) => {
    action();
    await fixture.whenStable();
  };
  return {el, router, step};
};

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('should walk through the stage routes of a round', async () => {
    const {el, router, step} = await render();
    expect(router.url).toBe('/');
    expect(el.querySelector('h1')?.textContent).toContain('Licznik kruków');
    expect(buttonByText(el, 'Gramy').disabled).toBe(true);

    const [first, second] = Array.from(el.querySelectorAll<HTMLInputElement>('input[maxlength="14"]'));
    await step(() => {
      type(first, 'Ania');
      type(second, 'Marek');
      type(el.querySelector<HTMLInputElement>('#limit') as HTMLInputElement, '50');
    });
    await step(() => buttonByText(el, 'Gramy').click());
    expect(router.url).toBe('/runda');
    expect(el.querySelector('h1')?.textContent).toContain('Runda 1');
    expect(el.textContent).toContain('Gramy do 50');

    await step(() =>
      (Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Ania')) as HTMLButtonElement).click(),
    );
    expect(router.url).toBe('/runda/pobudka');
    expect(el.querySelector('[role="dialog"]')?.textContent).toContain('Ania');

    await step(() => buttonByText(el, 'Tak, liczymy kruki').click());
    expect(router.url).toBe('/punkty');
    const scores = Array.from(el.querySelectorAll<HTMLInputElement>('input[inputmode="numeric"]'));
    await step(() => {
      type(scores[0], '2');
      type(scores[1], '7');
    });
    await step(() => buttonByText(el, 'Sprawdź i następna runda').click());

    expect(router.url).toBe('/runda');
    expect(el.querySelector('h1')?.textContent).toContain('Runda 2');
    expect(el.textContent).toContain('+2');
    expect(el.textContent).toContain('+7');
  });

  it('should show start points fields only when resuming a game', async () => {
    const {el, step} = await render();
    const pointsFields = () => el.querySelectorAll<HTMLInputElement>('input[aria-label^="Punkty gracza"]');
    expect(pointsFields()).toHaveLength(0);

    await step(() => el.querySelector<HTMLInputElement>('input[role="switch"]')?.click());
    expect(pointsFields()).toHaveLength(2);

    const [first, second] = Array.from(el.querySelectorAll<HTMLInputElement>('input[maxlength="14"]'));
    await step(() => {
      type(first, 'Ania');
      type(second, 'Marek');
      type(pointsFields()[0], '37');
      type(pointsFields()[1], '58');
    });
    await step(() => buttonByText(el, 'Gramy').click());

    expect(el.querySelector('h1')?.textContent).toContain('Runda 1');
    expect(el.textContent).toContain('37');
    expect(el.textContent).toContain('58');
  });

  it('should reset the game only after confirmation', async () => {
    const {el, router, step} = await render();
    const [first, second] = Array.from(el.querySelectorAll<HTMLInputElement>('input[maxlength="14"]'));
    await step(() => {
      type(first, 'Ania');
      type(second, 'Marek');
    });
    await step(() => buttonByText(el, 'Gramy').click());

    await step(() => buttonByText(el, 'Resetuj grę').click());
    const dialog = el.querySelector('[role="alertdialog"]');
    expect(dialog?.textContent).toContain('Resetować grę?');
    expect(document.activeElement?.textContent?.trim()).toBe('Nie, gramy dalej');

    await step(() => buttonByText(el, 'Nie, gramy dalej').click());
    expect(el.querySelector('[role="alertdialog"]')).toBeNull();
    expect(router.url).toBe('/runda');

    await step(() => buttonByText(el, 'Resetuj grę').click());
    await step(() => buttonByText(el, 'Tak, resetuj grę').click());
    expect(router.url).toBe('/');
    expect(el.querySelector<HTMLInputElement>('input[maxlength="14"]')?.value).toBe('');
  });

  it('should redirect a route of another stage to the current one', async () => {
    const {router} = await render('/koniec');
    expect(router.url).toBe('/');
  });

  describe('with a saved game', () => {
    beforeEach(() =>
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        stage: 'scores', limit: 100, round: 4, caller: 1, names: ['Ania', 'Marek'],
        players: [{name: 'Ania', total: 40, last: 6, outRound: 0}, {name: 'Marek', total: 77, last: 21, outRound: 0}],
      })),
    );

    it('should ask to restore it and continue on its stage', async () => {
      const {el, router, step} = await render('/punkty');
      expect(router.url).toBe('/');
      const dialog = el.querySelector('[role="dialog"]');
      expect(dialog?.textContent).toContain('runda 4');
      expect(dialog?.textContent).toContain('Marek');

      await step(() => buttonByText(el, 'Tak, wracamy do gry').click());
      expect(router.url).toBe('/punkty');
      expect(el.querySelector('[role="dialog"]')).toBeNull();
      expect(el.textContent).toContain('woła Marek');
    });

    it('should start over when declined', async () => {
      const {el, router, step} = await render();
      await step(() => buttonByText(el, 'Nie, zaczynamy od nowa').click());
      expect(router.url).toBe('/');
      expect(el.querySelector('[role="dialog"]')).toBeNull();
      expect(el.querySelector<HTMLInputElement>('input[maxlength="14"]')?.value).toBe('');
    });
  });
});
