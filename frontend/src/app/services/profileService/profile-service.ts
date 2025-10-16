import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  constructor(private http: HttpClient) { }

  private headers = new HttpHeaders;
  getClientData() {
    let token = localStorage.getItem("token");
    if (token) {
      this.headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
      });
    }
    return this.http.get(`${environment.apiUrl}/profile`, { headers: this.headers })
  }
}
