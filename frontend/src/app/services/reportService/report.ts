import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
// import { Observable } from 'rxjs';
// import { Post } from '../postsService/posts';
@Injectable({
  providedIn: 'root'
})


export class Report {

  constructor(private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object) { }


  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }
  public reportPost(id: Number, reason: string) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post(`${environment.apiUrl}/report/post/${id}`, reason, { headers });
  }

  public reportUser(id: string | undefined, reason: string) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post(`${environment.apiUrl}/report/user/${id}`, reason, { headers });
  }
  public getReports() {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get(`${environment.apiUrl}/report`, { headers });
  }
}
