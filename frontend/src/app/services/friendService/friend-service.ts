import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../authService/auth-service';
import { isPlatformBrowser } from '@angular/common';

export interface User {
  id: number;
  username: string;
}

export interface FriendRequest {
  id: number;
  user: User;    // sender
  friend: User;  // receiver
  status: string;
}

@Injectable({ providedIn: 'root' })
export class FriendService {
  private api = `${environment.apiUrl}/friends`;
  platformId = inject(PLATFORM_ID);
  constructor(private http: HttpClient, private auth: AuthService) { }
  private getHeaders(): HttpHeaders {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token) {
        return new HttpHeaders({
          'Authorization': `Bearer ${token}`
        });
      }
    }
    return new HttpHeaders(); // return empty headers if not browser or no token
  }
  sendRequest(senderId: string, receiverId: string): Observable<string> {
    const params = new HttpParams()
      .set('senderName', senderId)
      .set('receiverName', receiverId);
    const headers = this.getHeaders();
    console.log("headers =====> ", headers);

    return this.http.post(`${this.api}/request`, {}, { headers: headers, params, responseType: 'text' });
  }

  // respondToRequest(requestId: string, accept: boolean): Observable<string> {
  //   const params = new HttpParams()
  //     .set('requestId', requestId)
  //     .set('accept', accept);
  //   const token = this.auth.getToken();
  //   const headers = new HttpHeaders({
  //     'Authorization': `Bearer ${token}`
  //   });
  //   return this.http.post(`${this.api}/respond`, headers, { params, responseType: 'text' });
  // }

  getFollowers(username: string) {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.api}/followers/${username}`, { headers });
  }
  getFollowings(username: string) {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.api}/followings/${username}`, { headers });
  }
  // getFriends(userId: string): Observable<User[]> {
  //   return this.http.get<User[]>(`${this.api}/${userId}`);
  // }
  getFriendsSuggestion() {
    return this.http.get<User[]>(`${environment.apiUrl}/users/sugg`, {
      headers: this.getHeaders(),
    });
  }
}
