import {ChangeDetectionStrategy, Component, inject, input} from '@angular/core';
import {LucideDot, LucideX} from "@lucide/angular";
import {TranslocoPipe} from "@jsverse/transloco";
import {juniorStore} from "../../+state/junior-store";
import {JuniorCategory} from "../../models/junior-game-definition";

@Component({
  selector: 'clu-junior-items-table',
  imports: [
    LucideX,
    LucideDot,
    TranslocoPipe,
  ],
  templateUrl: './junior-items-table.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './junior-items-table.css',
})
export class JuniorItemsTable {
  category = input.required<JuniorCategory>();
  elements = input<string[]>([]);

  private readonly store = inject(juniorStore);

  protected isMarked(element: string) {
    return this.store.isMarked(this.category(), element);
  }

  protected toggle(element: string) {
    this.store.toggleMark(this.category(), element);
  }
}
