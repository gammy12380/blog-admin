import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be invalid when email and password are empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should mark the email control invalid for a malformed address', () => {
    component.form.controls.email.setValue('not-an-email');
    expect(component.form.controls.email.hasError('email')).toBeTrue();
  });

  it('should not call AuthService.login when the form is invalid', () => {
    component.submit();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should log in and navigate to /articles on a valid submit', () => {
    const user: User = { email: 'user@example.com' };
    authService.login.and.returnValue(of(user));
    spyOn(router, 'navigateByUrl');

    component.form.setValue({ email: 'user@example.com', password: 'secret1' });
    component.submit();

    expect(authService.login).toHaveBeenCalledWith('user@example.com', 'secret1');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/articles');
  });
});
