import {Stage} from './+state/sen-state.model';

/** Route of every stage of the game; the router only lets you see the current one. */
export const STAGE_URL: Record<Stage, string> = {
  setup: '/',
  round: '/runda',
  confirm: '/runda/pobudka',
  scores: '/punkty',
  end: '/koniec',
};
