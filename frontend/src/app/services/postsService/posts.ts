import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';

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
  liked: boolean;
  commentCount: number;
}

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
  updatePost(id: number, post: Post, file?: File): Observable<Post> {
    const formData = new FormData();
    formData.append('updatedPost', new Blob([JSON.stringify(post)], { type: 'application/json' }));
    console.log("formdata ==> ", formData)
    console.log("post ==> ", post)

    if (file) {
      formData.append('file', file);
    }
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.put<Post>(`${environment.apiUrl}/edit/${id}`, formData, { headers });
  }
  public getProfilePosts(user: string | null, page: number, size: number) {
    const token = this.getToken();
    // if (token) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    // }
    return this.http.get<Post[]>(`${environment.apiUrl}/posts/profile/${user}?page=${page}&size=${size}`, { headers });
  }

  public getFeedPosts(page: number, size: number) {
    const token = this.getToken();
    // if (token) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    // }
    return this.http.get<Post[]>(`${environment.apiUrl}/posts/feed?page=${page}&size=${size}`, { headers });
  }
  public deletePostByID(id: Number) {
    const token = this.getToken();
    // if (token) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    // }
    return this.http.delete(`${environment.apiUrl}/post/delete/${id}`, { headers });
  }
  likePost(postId: number) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.put(`${environment.apiUrl}/posts/like/${postId}`, {}, { headers });
  }

  unlikePost(postId: number) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.delete(`${environment.apiUrl}/posts/unlike/${postId}`, { headers });
  }
  toggleLike(post: Post) {
    const originalLiked = post.liked;
    const originalLikes = post.likes;

    // --- OPTIMISTIC UI UPDATE ---
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;

    if (post.liked) {
      // LIKE
      this.likePost(post.id).subscribe({
        next: () => { },
        error: () => {
          // revert on error
          post.liked = originalLiked;
          post.likes = originalLikes;
        }
      });

    } else {
      // UNLIKE
      this.unlikePost(post.id).subscribe({
        next: () => { },
        error: () => {
          // revert on error
          post.liked = originalLiked;
          post.likes = originalLikes;
        }
      });
    }
  }
  getLikedPosts(page: number, size: number) {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Post[]>(`${environment.apiUrl}/posts/Liked?page=${page}&size=${size}`, { headers });
  }
}

