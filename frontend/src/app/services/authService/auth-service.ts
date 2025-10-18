import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'token';
  // private baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) { }

  getToken(): string | null {
    // return localStorage.getItem(this.tokenKey);
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private headers = new HttpHeaders({
    'Authorization': `Bearer ${this.getToken()}`
  });

  validateToken(): Observable<boolean> {
    return this.http.get(`${environment.apiUrl}/validate`, { responseType: 'text', headers: this.headers })
      .pipe(
        map(() => true),
        catchError(() => of(false))
      );
  }
}
