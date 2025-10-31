import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LoginData {
  // private baseUrl = 'http://localhost:8080';
  constructor(private http: HttpClient) {
  }
  login(username: string, password: string) {
    console.log(environment.apiUrl)
    return this.http.post(`${environment.apiUrl}/login`, { username, password }, { responseType: 'json', withCredentials: true })
  }
}
