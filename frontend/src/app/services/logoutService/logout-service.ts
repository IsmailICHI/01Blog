import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class LogoutService {
  // private baseUrl = 'http://localhost:8080';
  constructor(private http: HttpClient) {
  }
  logout() {
    return this.http.post(`${environment.apiUrl}/logout`, {}, { withCredentials: true })
  }
}
