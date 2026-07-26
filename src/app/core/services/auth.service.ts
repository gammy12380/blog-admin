import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User } from '../models/user.model';

const STORAGE_KEY = 'blog-admin.currentUser';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly currentUser = signal<User | null>(this.readStoredUser());

  login(email: string, _password: string): Observable<User> {
    const user: User = { email };
    return of(user).pipe(
      delay(300),
      tap((loggedInUser) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
        this.currentUser.set(loggedInUser);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUser.set(null);
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
