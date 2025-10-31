// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { environment } from '../../../environments/environment';


export interface Post {
  id: number;
  title: string;
  content: string;
  creator: string;
  date: string; // or Date, depending on your API
  likes: number;
  comments: Comment[];
  post_pfp: string;
  postFile: File | null
  postFilePath: String;
  fileType: String;
}

// @Injectable({
//   providedIn: 'root'
// })


// export class Posts {
//   // private baseUrl = 'http://localhost:8080';
//   constructor(private http: HttpClient) {
//   }
//   public createPosts(post: Post, postFile: File) {
//     // console.log("post in service ==> ", post)
//     const formData = new FormData();
//     formData.append('post', new Blob([JSON.stringify(post)], { type: 'application/json' }));
//     // formData.append('content', post.content);
//     // Add any additional fields required by the Post class
//     formData.append('file', postFile);  // "file" must match @RequestParam("file")
//     // console.log("form data :", formData)
//     const token = localStorage.getItem('token');
//     // const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
//     const headers = new HttpHeaders({
//       'Authorization': `Bearer ${token}`
//     });
//     return this.http.post<Post>(`${environment.apiUrl}/posts`, formData, { headers });
//   }
//   public getPosts() {
//     return this.http.get<Post[]>(`${environment.apiUrl}/posts`)
//   }
// }
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class Posts {
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) { }

  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  public createPosts(post: Post, postFile: File) {
    const formData = new FormData();
    formData.append('post', new Blob([JSON.stringify(post)], { type: 'application/json' }));
    formData.append('file', postFile);

    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<Post>(`${environment.apiUrl}/posts`, formData, { headers });
  }

  public getPosts() {
    return this.http.get<Post[]>(`${environment.apiUrl}/posts`);
  }
}

