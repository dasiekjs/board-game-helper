import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {senStore} from './+state/sen-store';
import {STAGE_URL} from './stage-urls';

/** Lets the router show only the URL of the current game stage and redirects anything else there. */
export const stageGuard: CanActivateFn = (_route, state) => {
  const expected = STAGE_URL[inject(senStore).stage()];
  const path = state.url.split(/[?#]/)[0];
  return path === expected ? true : inject(Router).parseUrl(expected);
};
