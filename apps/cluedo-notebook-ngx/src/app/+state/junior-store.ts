import {effect} from "@angular/core";
import {patchState, signalStore, withHooks, withMethods, withState} from "@ngrx/signals";
import {JuniorCategory, JuniorGameDefinition} from "../models/junior-game-definition";
import {juniorMarkKey, JuniorState} from "./junior-state.model";

const initialState: JuniorState = {
  categories: {
    who: [],
    where: [],
    furniture: [],
    what: [],
  },
  marks: {},
};

const LOCAL_STORAGE_KEY = 'dasiekjs:cluedo-junior-notebook-state';

export const juniorStore = signalStore(
  {providedIn: 'root'},
  withState(initialState),
  withHooks({
    onInit: (store) => {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const savedState = JSON.parse(saved);
        patchState(store, {marks: savedState?.marks ?? {}});
      }
      effect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({marks: store.marks()}));
      });
    }
  }),
  withMethods((store) => ({
    loadDefinition: (definition: JuniorGameDefinition) => {
      patchState(store, {categories: {...initialState.categories, ...definition.definition}});
    },
    isMarked: (category: JuniorCategory, element: string): boolean => {
      return store.marks()[juniorMarkKey(category, element)] ?? false;
    },
    toggleMark: (category: JuniorCategory, element: string) => {
      const key = juniorMarkKey(category, element);
      patchState(store, (state) => ({
        marks: {...state.marks, [key]: !state.marks[key]}
      }));
    },
    reset: () => {
      patchState(store, {marks: {}});
    }
  }))
);
