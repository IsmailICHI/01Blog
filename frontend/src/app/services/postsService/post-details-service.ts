import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Post } from './posts';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PostDetailsService {
  constructor(private http: HttpClient) { }

  getPostById(id: number): Observable<Post> {
    return this.http.get<Post>(`${environment.apiUrl}/post/${id}`);
  }
}
