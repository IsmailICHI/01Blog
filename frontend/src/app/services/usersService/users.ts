import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  username: string;
  filepath: string;
  role: string
  status: string
}


@Injectable({
  providedIn: 'root'
})
export class Users {
  // private baseUrl = 'http://localhost:8080';
  users = [];
  constructor(private http: HttpClient) {

  }
  private headers = new HttpHeaders({
    'Authorization': `Bearer ${localStorage.getItem("token")}`
  });
  getAllusers() {
    return this.http.get<User[]>(`${environment.apiUrl}/users`, { responseType: 'json', headers: this.headers })
  }
}
