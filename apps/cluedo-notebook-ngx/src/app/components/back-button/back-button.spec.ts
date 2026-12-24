import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {of} from 'rxjs';
import {expect, vi} from 'vitest';
import {BackButton} from './back-button';
import {getTranslocoModule} from '../../../test/transloco-testing.module';

describe('BackButton', () => {
  let fixture: ComponentFixture<BackButton>;
  let dialogResult: boolean | undefined;
  const open = vi.fn(() => ({afterClosed: () => of(dialogResult)}));

  beforeEach(async () => {
    open.mockClear();
    await TestBed.configureTestingModule({
      imports: [getTranslocoModule(), BackButton],
      providers: [provideRouter([]), {provide: MatDialog, useValue: {open}}],
    }).compileComponents();

    fixture = TestBed.createComponent(BackButton);
    await fixture.whenStable();
  });

  const click = () => (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

  it('should navigate to game selection after confirmation', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    dialogResult = true;

    click();

    expect(open).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('should stay on the page when dialog is cancelled or dismissed', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    dialogResult = false;
    click();
    dialogResult = undefined;
    click();

    expect(open).toHaveBeenCalledTimes(2);
    expect(navigate).not.toHaveBeenCalled();
  });
});
