import {Component, ChangeDetectionStrategy} from '@angular/core';
import {RouterOutlet} from "@angular/router";

@Component({
  selector: 'clu-root',
  imports: [
    RouterOutlet
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<router-outlet/>',
})
export class AppRoot {}
