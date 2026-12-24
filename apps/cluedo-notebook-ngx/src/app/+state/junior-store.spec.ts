import {TestBed} from "@angular/core/testing";
import {expect} from "vitest";
import {juniorStore} from "./junior-store";
import {JuniorGameDefinition} from "../models/junior-game-definition";

const TestingDefinition: JuniorGameDefinition = {
  title: 'Test Junior',
  definition: {
    who: ['who-1', 'who-2'],
    where: ['where-1'],
    furniture: ['furniture-1', 'furniture-2', 'furniture-3'],
    what: ['what-1'],
  }
};

describe('juniorStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('should start with empty categories and no marks', () => {
    const store = TestBed.inject(juniorStore);

    expect(store.categories().who).toHaveLength(0);
    expect(store.categories().where).toHaveLength(0);
    expect(store.categories().furniture).toHaveLength(0);
    expect(store.categories().what).toHaveLength(0);
    expect(store.marks()).toEqual({});
  });

  it('should load categories from definition', () => {
    const store = TestBed.inject(juniorStore);
    store.loadDefinition(TestingDefinition);

    expect(store.categories().who).toEqual(['who-1', 'who-2']);
    expect(store.categories().furniture).toHaveLength(3);
  });

  it('should toggle mark of an element', () => {
    const store = TestBed.inject(juniorStore);
    store.loadDefinition(TestingDefinition);

    expect(store.isMarked('who', 'who-1')).toBeFalsy();
    store.toggleMark('who', 'who-1');
    expect(store.isMarked('who', 'who-1')).toBeTruthy();
    expect(store.isMarked('who', 'who-2'), 'Other elements should stay unmarked').toBeFalsy();
    store.toggleMark('who', 'who-1');
    expect(store.isMarked('who', 'who-1')).toBeFalsy();
  });

  it('should keep marks separate per category', () => {
    const store = TestBed.inject(juniorStore);
    store.toggleMark('where', 'same');

    expect(store.isMarked('where', 'same')).toBeTruthy();
    expect(store.isMarked('what', 'same')).toBeFalsy();
  });

  it('should clear marks on reset but keep categories', () => {
    const store = TestBed.inject(juniorStore);
    store.loadDefinition(TestingDefinition);
    store.toggleMark('what', 'what-1');

    store.reset();

    expect(store.marks()).toEqual({});
    expect(store.categories().who).toHaveLength(2);
  });
});
