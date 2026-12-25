export const DEFAULT_LIMIT = 100;
export const MIN_LIMIT = 10;
export const MAX_LIMIT = 990;
export const LIMIT_STEP = 10;
export const WAKE_UP_PENALTY = 5;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;

export const STAGES = ['setup', 'round', 'confirm', 'scores', 'end'] as const;
export type Stage = (typeof STAGES)[number];

export interface Player {
  name: string;
  total: number;
  /** Ravens scored in the previous round (incl. penalty), null before first round. */
  last: number | null;
  /** Round in which the player reached the limit; 0 while still in game. */
  outRound: number;
}

/** Ravens typed per player index for the current round. */
export type RoundPoints = Record<number, string>;

export interface RoundSnapshot {
  players: Player[];
  round: number;
  caller: number | null;
  points: RoundPoints;
  news: string;
}

/** Everything that is persisted between visits. */
export interface SenGame extends RoundSnapshot {
  stage: Stage;
  names: string[];
  /** Setup: continuing an interrupted game, so players start with the ravens typed in startPoints. */
  resuming: boolean;
  /** Setup: ravens each player already has, aligned with names. */
  startPoints: string[];
  penaltyOn: boolean;
  /** Score at which a player is out; 0 while the field is being typed. */
  limit: number;
  history: RoundSnapshot[];
}

export interface SenState extends SenGame {
  /** Game found in storage on start, waiting for the player to restore or discard it. */
  savedGame: SenGame | null;
}

export interface ScoreRow {
  index: number;
  player: Player;
  value: number | null;
  fine: number;
  total: number;
}
