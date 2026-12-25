export const JUNIOR_CATEGORIES = ['who', 'where', 'furniture', 'what'] as const;

export type JuniorCategory = typeof JUNIOR_CATEGORIES[number];

export interface JuniorGameDefinition {
  title: string;
  definition: Record<JuniorCategory, string[]>;
}
