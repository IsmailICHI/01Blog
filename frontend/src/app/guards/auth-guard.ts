import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/authService/auth-service';
import { of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getToken();
  if (!token) {
    router.navigate(['/']);
    return of(false);
  }

  return authService.validateToken()
    .pipe(
      map((valid) => {
        if (!valid) {
          router.navigate(['/']);
          return false;
        }
        // router.navigate(['/feed']);
        return true;
      }),
      catchError(() => {
        router.navigate(['/']);
        return of(false);
      })
    );
};
