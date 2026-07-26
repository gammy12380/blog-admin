import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['isLoggedIn']);
    router = jasmine.createSpyObj<Router>('Router', ['parseUrl']);

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    });
  });

  function runGuard() {
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
  }

  it('should allow navigation when the user is logged in', () => {
    authService.isLoggedIn.and.returnValue(true);

    expect(runGuard()).toBeTrue();
  });

  it('should redirect to /login when the user is not logged in', () => {
    authService.isLoggedIn.and.returnValue(false);
    const urlTree = {} as ReturnType<Router['parseUrl']>;
    router.parseUrl.and.returnValue(urlTree);

    expect(runGuard()).toBe(urlTree);
    expect(router.parseUrl).toHaveBeenCalledWith('/login');
  });
});
