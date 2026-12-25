import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { cluedoStore } from '../../+state/store';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {LucideSearchAlert, LucideRefreshCcwDot, LucideRotateCcw, LucideUserPlus, LucideUserRoundSearch} from "@lucide/angular";
import { MatDialog } from '@angular/material/dialog';
import { MatTab, MatTabGroup, MatTabLabel } from '@angular/material/tabs';
import { ItemsTable } from '../../components/items-table/items-table';
import { AddPlayer } from '../../components/add-player/add-player';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatBottomSheet} from "@angular/material/bottom-sheet";
import {PreviewData} from "../../components/preview-data/preview-data";
import {BackButton} from '../../components/back-button/back-button';

@Component({
  selector: 'clu-dream-notebook',
  imports: [
    TranslocoPipe,
    LucideSearchAlert,
    LucideRefreshCcwDot,
    LucideRotateCcw,
    LucideUserPlus,
    LucideUserRoundSearch,
    MatTabGroup,
    MatTab,
    MatTabLabel,
    ItemsTable,
    MatIconButton,
    MatButton,
    BackButton,
  ],
  templateUrl: './notebook.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./notebook.scss', './notebook.css'],
})
export class Notebook {
  private store = inject(cluedoStore);
  private dialog = inject(MatDialog);
  private bottomSheet = inject(MatBottomSheet);
  private transloco = inject(TranslocoService);

  protected type = this.store.gameDefinition();

  protected suspects = this.store.suspects();
  protected items = this.store.items();
  protected rooms = this.store.rooms();

  protected canAddMorePlayer = computed(() => this.store.canAddMorePlayer());

  protected readonly version = process.env.APP_VERSION;

  addPlayer() {
    const ref = this.dialog.open(AddPlayer);

    ref.afterClosed().subscribe((playerName) => {
      if (playerName) {
        this.store.addPlayer(playerName);
      }
    });
  }

  protected reset() {
    if (confirm(this.transloco.translate('actions.reset.message'))) {
      this.store.resetGame();
    }
  }
  protected previewData() {
    this.bottomSheet.open(PreviewData);
  }

  protected resetWithoutPlayers() {
    if (confirm(this.transloco.translate('actions.resetWithoutPlayers.message'))) {
      this.store.resetWithoutPlayers();
    }
  }
}
