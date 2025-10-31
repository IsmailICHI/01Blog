import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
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
  constructor(private http: HttpClient) { }

  getToken(): string | null {
    // if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    // console.log("token in auth service ====> ", localStorage.getItem(this.tokenKey))
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.tokenKey);
    }
    console.log("window ?", typeof window)
    console.log("localStrge ?", typeof localStorage)
    return null
    // }
    // return null;
    // return localStorage.getItem(this.tokenKey);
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

  isAdmin(): boolean {
    console.log("Role is : ", this.getRole())
    return this.isLoggedIn() && this.getRole() === 'admin';
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const decoded: JwtPayload = jwtDecode(token);
    console.log("decoed ==> ", decoded)
    return decoded.exp * 1000 > Date.now();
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
