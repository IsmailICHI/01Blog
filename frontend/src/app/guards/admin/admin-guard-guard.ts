import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/authService/auth-service';

export const adminGuardGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn() && authService.getRole()?.toLowerCase() === 'admin') {
    console.log("User is admin and logged in");
    return true;
  }

  router.navigate(['/feed']);
  return false;
};