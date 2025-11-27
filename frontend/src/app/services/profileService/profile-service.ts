import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../authService/auth-service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  public username = '';
  public filepath = '';
  private headers = new HttpHeaders();

  constructor(private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
    private auth: AuthService) { }

  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  public getClientData(user: string | null): any {
    const token = this.getToken();
    // console.log("token in feed ==================+++++>", token);

    if (token) {
      this.headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
      });
    }
    // const params = user ? new HttpParams().set('user', user) : new HttpParams().set('user', 'Me');
    return this.http.get<{ username: string; filepath: string }>(
      `${environment.apiUrl}/profile/${user}`,
      { headers: this.headers }
    ).pipe(
      tap((response) => {
        console.log("response from profile is :", response)
        this.username = response.username;
        if (response.filepath) {
          const temp = response.filepath.split('/');
          this.filepath = 'app-uploads/pfp/' + temp[temp.length - 1];
        }
      })
    );
  }
  private api = `${environment.apiUrl}/friends`;
  getFollowers(username: string) {
    const token = this.getToken();
    // console.log("token in feed ==================+++++>", token);

    if (token) {
      this.headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
      });
    }
    return this.http.get(`${this.api}/followers/${username}`, { headers: this.headers });
  }
  getFollowings(username: string) {
    const token = this.getToken();
    // console.log("token in feed ==================+++++>", token);

    if (token) {
      this.headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
      });
    }
    return this.http.get(`${this.api}/followings/${username}`, { headers: this.headers });
  }
}
