import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/authService/auth-service';

export const adminGuardGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  try {
    if (authService.getRole()?.toLowerCase() === 'admin') {
      console.log("-----------------------****************User is admin and logged in****************--------------");
      return true;
    }
  } catch (error) {
    console.log("error getting role in the guard ")
    router.navigate(['/feed']);
    // return
    return false;
  }
  return false;
};