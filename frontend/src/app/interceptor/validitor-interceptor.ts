import { Injectable, inject } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpErrorResponse,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpResponse
} from '@angular/common/http';
import { AuthService } from '../services/authService/auth-service';
import { catchError } from 'rxjs/operators';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { LogoutService } from '../services/logoutService/logout-service';

@Injectable()
export class JwtInterceptor {
  private readonly authService = inject(AuthService);
  private readonly logoutService = inject(LogoutService);
  constructor(private router: Router) { }


  intercept(req: HttpRequest<any>, next: HttpHandlerFn) {
    // console.log("<<---------------------------------------INTERCEPTOR TRIGGERED--------------------------------------->");

    const token = this.authService.getToken();
    // console.log("Token in interceptor ======++>", token);

    const cloned = token
      ? req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      })
      : req;

    return next(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        // console.error('INTERCEPTOR ERROR:', error);

        // 🔥 Handle based on status code
        switch (error.status) {

          case 0:
            // Server not reachable
            // console.warn('🔥 Backend not reachable.');
            break;

          case 400:
            // console.warn('❗ Bad Request');
            break;

          case 401:
            // console.warn('🔒 Unauthorized - token invalid or expired');
            // optional auto logout:
            localStorage.clear()
            this.logoutService.logout();
            this.router.navigate([""])
            break;

          case 403:
            // console.warn('🚫 Forbidden - insufficient permissions');
            break;

          case 404:
            // console.warn('🔎 Resource Not Found');
            this.router.navigate(["/NotFound"]);
            break;

          case 500:
            // console.warn('💥 Internal Server Error');
            break;

          default:
          // console.warn('⚠ Unknown error occurred');
        }

        // You can rethrow the error so components can handle it
        return throwError(() => error);
        // return of(new HttpResponse({ status: 200, body: '' }));
      })
    );
  }
}
