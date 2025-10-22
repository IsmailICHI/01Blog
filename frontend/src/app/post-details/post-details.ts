import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostDetailsService } from '../services/postsService/post-details-service';
import { Post } from '../services/postsService/posts';
import { Comment } from '../services/postsService/comment-service';
import { CommonModule } from '@angular/common';
import { HomePage } from '../home-page/home-page';
// import { Post } from '../post.model';

@Component({
  selector: 'app-post-details',
  templateUrl: './post-details.html',
  imports: [RouterLink, CommonModule, HomePage],
  styleUrls: ['./post-details.css',]
})
export class PostDetailsComponent implements OnInit {
  post!: Post;
  comments!: Comment[];
  postId!: number;

  constructor(private route: ActivatedRoute, private postService: PostDetailsService) { }

  ngOnInit(): void {
    this.getPostData()
  }
  getPostData() {
    this.postId = Number(this.route.snapshot.paramMap.get('id'));
    this.postService.getPostById(this.postId).subscribe({
      next: (data: any) => {
        this.post = data
        this.comments = data.comments
        console.log(`----------post data with id = ${this.postId} : `, data)
      },
      error: (err: Error) => console.error('Post not found:', err)
    });
  }
  public dateFormatter(time: string | number | Date): string {
    const now = new Date();
    const then = new Date(time);
    const diffInMs = now.getTime() - then.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return "just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }
}
