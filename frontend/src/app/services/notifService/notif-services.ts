import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from '../authService/auth-service';

@Injectable({
  providedIn: 'root'
})
export class NotifServices {
  constructor(private auth: AuthService, private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) { }

  // createNotif(sender: string, receipient: string) {
  //   const params = new HttpParams()
  //     .set('senderName', sender)
  //     .set('receiverName', receipient);
  //   const token = this.auth.getToken();
  //   const headers = new HttpHeaders({
  //     'Authorization': `Bearer ${token}`
  //   });
  //   return this.http.post(`${environment.apiUrl}/notif`, headers, { params })
  // }
  getNotifByUser(username: string) {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${environment.apiUrl}/notifs/${username}`, { headers })
  }
  markAsRead(notifId: number) {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.delete(`${environment.apiUrl}/notifs/read/${notifId}`, { headers })
  }
}
