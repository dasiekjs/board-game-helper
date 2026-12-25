import {Component, signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {expect} from 'vitest';
import {isRoyalName, PlayerName} from './player-name';

@Component({imports: [PlayerName], template: '<sen-player-name [name]="name()" />'})
class Host {
  readonly name = signal('Olek');
}

describe('PlayerName', () => {
  it.each(['Olek', 'olek', ' OLEK '])('should crown "%s"', (name) => {
    expect(isRoyalName(name)).toBe(true);
  });

  it.each(['Aleksander', 'Ola', 'Aleks', 'Olek K.', 'Kuba'])('should not crown "%s"', (name) => {
    expect(isRoyalName(name)).toBe(false);
  });

  it('should render the chess king icon next to a royal name only', async () => {
    const fixture = TestBed.createComponent(Host);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const crown = el.querySelector('svg[data-testid="royal-crown"]');
    const host = el.querySelector('sen-player-name');
    expect(host?.firstElementChild).toBe(crown);
    expect(host?.lastChild?.textContent).toBe('Olek');
    expect(crown).not.toBeNull();
    expect(crown?.getAttribute('aria-hidden')).toBe('true');
    expect(crown?.querySelector('title')?.textContent).toBe('Król');

    fixture.componentInstance.name.set('Marek');
    await fixture.whenStable();
    expect(el.querySelector('svg[data-testid="royal-crown"]')).toBeNull();
  });
});
