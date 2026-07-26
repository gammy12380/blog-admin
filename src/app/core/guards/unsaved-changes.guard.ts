import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (
  component
): boolean | Observable<boolean> => {
  if (!component.hasUnsavedChanges()) {
    return true;
  }

  return inject(MatDialog)
    .open(ConfirmDialogComponent, {
      data: {
        title: '尚有未儲存的變更',
        message: '離開這個頁面後，剛剛輸入的內容將會遺失，確定要離開嗎？'
      }
    })
    .afterClosed()
    .pipe(map((confirmed) => confirmed === true));
};
