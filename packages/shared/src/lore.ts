import catalog from './lore-catalog.json';

export interface LoreEntry {
  term: string;
  source: string;
  quote: string;
  sourceUrl: string;
  meaning: string;
  adaptation: string;
}

export const LORE_CATALOG: readonly LoreEntry[] = catalog;
