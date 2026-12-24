import {JuniorCategory} from "../models/junior-game-definition";

export type JuniorMarks = Record<string, boolean>;

export interface JuniorState {
  categories: Record<JuniorCategory, string[]>;
  marks: JuniorMarks;
}

export const juniorMarkKey = (category: JuniorCategory, element: string) => `${category}.${element}`;
