import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {TranslocoPipe, TranslocoService} from '@jsverse/transloco';
import {LucideRotateCcw, LucideSearchAlert} from "@lucide/angular";
import {MatTab, MatTabGroup, MatTabLabel} from '@angular/material/tabs';
import {MatIconButton} from '@angular/material/button';
import {juniorStore} from '../../+state/junior-store';
import {JuniorItemsTable} from '../../components/junior-items-table/junior-items-table';
import {JUNIOR_CATEGORIES} from '../../models/junior-game-definition';
import {BackButton} from '../../components/back-button/back-button';

@Component({
  selector: 'clu-junior-notebook',
  imports: [
    TranslocoPipe,
    LucideSearchAlert,
    LucideRotateCcw,
    MatTabGroup,
    MatTab,
    MatTabLabel,
    MatIconButton,
    JuniorItemsTable,
    BackButton,
  ],
  host: {class: 'theme-junior'},
  templateUrl: './junior-notebook.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['../notebook/notebook.scss', '../notebook/notebook.css'],
})
export class JuniorNotebook {
  private readonly store = inject(juniorStore);
  private readonly transloco = inject(TranslocoService);

  protected readonly categories = JUNIOR_CATEGORIES;
  protected readonly elements = this.store.categories;

  protected readonly version = process.env.APP_VERSION;

  protected reset() {
    if (confirm(this.transloco.translate('actions.reset.message'))) {
      this.store.reset();
    }
  }
}
