import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {expect} from 'vitest';
import {GameSelector} from './game-selector';
import {getTranslocoModule} from '../../../test/transloco-testing.module';

describe('GameSelector', () => {
  let fixture: ComponentFixture<GameSelector>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [getTranslocoModule(), GameSelector],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GameSelector);
    await fixture.whenStable();
  });

  it('should render a tile per game linking to its notebook', () => {
    const tiles: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a.game-tile'));

    const text = (tile: HTMLElement, selector: string) => tile.querySelector(selector)?.textContent?.trim();

    expect(tiles.map((tile) => text(tile, '.game-tile-title'))).toEqual(['Wersja klasyczna', 'Junior']);
    expect(tiles.map((tile) => text(tile, '.game-tile-subtitle'))).toEqual([undefined, 'Zagadka z laboratorium przyrodniczego']);
    expect(tiles.map((tile) => tile.querySelector('svg') !== null)).toEqual([true, true]);
    expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual(['/classic', '/junior']);
  });
});
