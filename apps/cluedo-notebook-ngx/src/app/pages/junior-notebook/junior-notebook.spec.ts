import {ComponentFixture, TestBed} from '@angular/core/testing';
import {expect} from "vitest";
import {JuniorNotebook} from './junior-notebook';
import {getTranslocoModule} from "../../../test/transloco-testing.module";

describe('JuniorNotebook', () => {
  let fixture: ComponentFixture<JuniorNotebook>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [getTranslocoModule(), JuniorNotebook],
    }).compileComponents();

    fixture = TestBed.createComponent(JuniorNotebook);
    await fixture.whenStable();
  });

  it('should render four category tabs', () => {
    const labels: string[] = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role="tab"]'))
      .map((tab) => tab.textContent?.trim() ?? '');
    expect(labels).toEqual(['Kto', 'Gdzie', 'Meble', 'Co']);
  });
});
