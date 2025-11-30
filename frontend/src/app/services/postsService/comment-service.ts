import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';

export interface Comment {
  id: number;
  comment_pfp: string;
  content: string;
  creator: string;
  date: string;
  likes: number;
  postId: number;
}

@Injectable({
  providedIn: 'root'
})
export class Comments {
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) { }

  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  public createComment(comment: Comment) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<Comment>(`${environment.apiUrl}/comments`, comment, { headers });
  }

  public getcomments(postId: number, page: number, size: number) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Comment[]>(`${environment.apiUrl}/comments?postId=${postId}&page=${page}&size=${size}`, { headers });
  }
  public deleteComment(commentId: number) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.delete(`${environment.apiUrl}/comments/${commentId}`, { headers });
  }
}
