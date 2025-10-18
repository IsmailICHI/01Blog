import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';


export interface Post {
  id: number;
  title: string;
  content: string;
  creator: string;
  date: string; // or Date, depending on your API
  likes: number;
  comments: Comment[];
  post_Pfp: string;
}

@Injectable({
  providedIn: 'root'
})


export class Posts {
  // private baseUrl = 'http://localhost:8080';
  constructor(private http: HttpClient) {
  }
  public createPosts(post: Post) {
    console.log("post in service ==> ", post)
    const token = localStorage.getItem('token');
    // const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<Post>(`${environment.apiUrl}/posts`, post, { headers });
  }
  public getPosts() {
    return this.http.get<Post[]>(`${environment.apiUrl}/posts`)
  }
}
