
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  username: string;
  filepath: string;
  role: string
  status: string
}


// import { User } from './user.model'; // optional, if you extract it

@Injectable({
  providedIn: 'root'
})
export class Users {
  users = [];

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  // ✅ Create headers dynamically and safely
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

  // ✅ Use dynamic headers each time
  getAllUsers() {
    return this.http.get<User[]>(`${environment.apiUrl}/users`, {
      headers: this.getHeaders(),
    });
  }
  getAllUsersForAdmin() {
    return this.http.get<User[]>(`${environment.apiUrl}/admin/users`, {
      headers: this.getHeaders(),
    });
  }
}

