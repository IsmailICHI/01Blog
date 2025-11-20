import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Post } from './posts';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../authService/auth-service';

@Injectable({
  providedIn: 'root'
})
export class PostDetailsService {
  constructor(private http: HttpClient, private auth: AuthService) { }

  getPostById(id: number): Observable<Post> {
    const token = this.auth.getToken()
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Post>(`${environment.apiUrl}/post/${id}`, { headers  });
  }
}
