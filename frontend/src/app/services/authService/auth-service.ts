import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload {
  sub: string;
  role: string;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly isBrowser: boolean;
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  getToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      return localStorage.getItem(this.tokenKey);
    } catch {
      return null;
    }
  }

  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      return decoded.role;
    } catch {
      return null;
    }
  }

  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      return decoded.sub;
    } catch {
      return null;
    }
  }
  isAdmin(): boolean {
    console.log("Role is : ", this.getRole())
    return this.isLoggedIn() && this.getRole() === 'admin';
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch (error) {
      console.error('Invalid Token!')
      return false
    }
    // console.log("decoed ==> ", decoded)
  }
  // private headers = new HttpHeaders({
  //   'Authorization': `Bearer ${this.getToken()}`
  // });

  validateToken(): Observable<boolean> {
    const token = this.getToken();
    if (!token) return of(false);

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get(`${environment.apiUrl}/validate`, { responseType: 'text', headers })
      .pipe(
        map(() => true),
        catchError(() => of(false))
      );
  }


  // validateToken(): Observable<boolean> {
  //   return this.http.get(`${environment.apiUrl}/validate`, { responseType: 'text', headers: this.headers })
  //     .pipe(
  //       map(() => true),
  //       catchError(() => of(false))
  //     );
  // }
}