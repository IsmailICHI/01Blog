import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../authService/auth-service';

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

  constructor(private http: HttpClient, private auth: AuthService) { }

  sendRequest(senderId: string, receiverId: string): Observable<string> {
    const params = new HttpParams()
      .set('senderName', senderId)
      .set('receiverName', receiverId);
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.api}/request`, headers, { params, responseType: 'text' });
  }

  respondToRequest(requestId: string, accept: boolean): Observable<string> {
    const params = new HttpParams()
      .set('requestId', requestId)
      .set('accept', accept);

    return this.http.post(`${this.api}/respond`, null, { params, responseType: 'text' });
  }

  getPendingRequests(userId: string): Observable<FriendRequest[]> {
    return this.http.get<FriendRequest[]>(`${this.api}/pending/${userId}`);
  }

  getFriends(userId: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.api}/${userId}`);
  }
}
