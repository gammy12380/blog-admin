import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes.guard';

describe('unsavedChangesGuard', () => {
  let dialog: jasmine.SpyObj<MatDialog>;

  beforeEach(() => {
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);

    TestBed.configureTestingModule({
      providers: [{ provide: MatDialog, useValue: dialog }]
    });
  });

  function runGuard(component: HasUnsavedChanges): boolean | Observable<boolean> {
    return TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        component,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot
      )
    ) as boolean | Observable<boolean>;
  }

  it('should allow navigation without opening a dialog when there are no unsaved changes', () => {
    const component: HasUnsavedChanges = { hasUnsavedChanges: () => false };

    expect(runGuard(component)).toBeTrue();
    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('should block navigation when the user cancels the confirmation dialog', (done) => {
    const component: HasUnsavedChanges = { hasUnsavedChanges: () => true };
    dialog.open.and.returnValue({ afterClosed: () => of(false) } as MatDialogRef<unknown>);

    const result = runGuard(component) as Observable<boolean>;
    result.subscribe((confirmed) => {
      expect(confirmed).toBeFalse();
      done();
    });
  });

  it('should allow navigation when the user confirms leaving', (done) => {
    const component: HasUnsavedChanges = { hasUnsavedChanges: () => true };
    dialog.open.and.returnValue({ afterClosed: () => of(true) } as MatDialogRef<unknown>);

    const result = runGuard(component) as Observable<boolean>;
    result.subscribe((confirmed) => {
      expect(confirmed).toBeTrue();
      done();
    });
  });
});
