import {ComponentFixture, TestBed} from '@angular/core/testing';
import {expect} from "vitest";
import {JuniorItemsTable} from './junior-items-table';
import {juniorStore} from "../../+state/junior-store";
import {getTranslocoModule} from "../../../test/transloco-testing.module";

describe('JuniorItemsTable', () => {
  let fixture: ComponentFixture<JuniorItemsTable>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [getTranslocoModule(), JuniorItemsTable],
    }).compileComponents();

    fixture = TestBed.createComponent(JuniorItemsTable);
    fixture.componentRef.setInput('category', 'who');
    fixture.componentRef.setInput('elements', ['a', 'b']);
    await fixture.whenStable();
  });

  it('should render a row per element', () => {
    const rows = fixture.nativeElement.querySelectorAll('tr.items-table-row');
    expect(rows).toHaveLength(2);
  });

  it('should toggle mark when row is clicked', async () => {
    const store = TestBed.inject(juniorStore);
    const row: HTMLElement = fixture.nativeElement.querySelector('tr.items-table-row');

    row.click();
    fixture.detectChanges();
    expect(store.isMarked('who', 'a')).toBeTruthy();
    expect(row.classList).toContain('marked');

    row.click();
    fixture.detectChanges();
    expect(store.isMarked('who', 'a')).toBeFalsy();
    expect(row.classList).not.toContain('marked');
  });
});
