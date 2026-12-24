import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {MatIconButton} from '@angular/material/button';
import {TranslocoPipe} from '@jsverse/transloco';
import {LucideArrowLeft} from '@lucide/angular';
import {ConfirmDialog, ConfirmDialogData} from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'clu-back-button',
  imports: [MatIconButton, LucideArrowLeft, TranslocoPipe],
  template: `
    <button matIconButton type="button" (click)="goBack()" [attr.aria-label]="'actions.back.label' | transloco">
      <svg lucideArrowLeft color="var(--clu-accent)"></svg>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BackButton {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  protected goBack() {
    this.dialog
      .open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
        data: {
          title: 'actions.back.title',
          message: 'actions.back.message',
          confirm: 'actions.back.confirm',
          cancel: 'actions.back.cancel',
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.router.navigateByUrl('/');
        }
      });
  }
}
