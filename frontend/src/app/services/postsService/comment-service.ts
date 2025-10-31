import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';


export interface Comment {
  id: number;
  comment_pfp: string;
  content: string;
  creator: string;
  date: string; // or Date, depending on your API
  likes: number;
  postId: number;
  // comments: any[];
}

@Injectable({
  providedIn: 'root'
})


export class Comments {
  // private baseUrl = 'http://localhost:8080';
  constructor(private http: HttpClient) {
  }
  public createComment(comment: Comment) {
    // console.log("comment in service ==> ", comment)
    const token = localStorage.getItem('token');
    // const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<Comment>(`${environment.apiUrl}/comments`, comment, { headers });
  }
  public getcomments(postId: number) {
    return this.http.get<Comment[]>(`${environment.apiUrl}/comments?postId=${postId}`,)
  }
}
