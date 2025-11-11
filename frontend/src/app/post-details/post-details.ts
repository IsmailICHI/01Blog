import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { PostDetailsService } from '../services/postsService/post-details-service';
import { Post } from '../services/postsService/posts';
import { Comment } from '../services/postsService/comment-service';
import { CommonModule } from '@angular/common';
import { HomePage } from '../home-page/home-page';
// import { Post } from '../post.model';

@Component({
  standalone: true,
  selector: 'app-post-details',
  templateUrl: './post-details.html',
  imports: [RouterLink, CommonModule, HomePage],
  styleUrls: ['./post-details.css',]
})
export class PostDetailsComponent {
  post!: Post;
  comments!: Comment[];
  postId!: number;
  fileType2!: string;
  isLoading: boolean = true;
  constructor(private route: ActivatedRoute,
    private postService: PostDetailsService,
    private cd: ChangeDetectorRef
  ) { }



  ngOnInit(): void {
    // this.route.events.pipe(
    //   filter(event => event instanceof NavigationEnd)
    // ).subscribe((event: NavigationEnd) => {
    //   if (event.urlAfterRedirects === '/feed') {
    //     this.getPostData();
    //   }
    // });
    this.getPostData()

  }
  async getPostData() {
    // this.postId = Number(this.route.snapshot.paramMap.get('id'));
    this.route.paramMap.subscribe((params: ParamMap) => {
      // params.keys.forEach(key => {
      // console.log("key ", params.get(key))
      this.postId = Number(params.get('id'))
      // });
      if (this.postId) {
        this.postService.getPostById(this.postId).subscribe({
          next: (data: any) => {
            this.post = data
            console.log("data :::: " , data)
            this.post.postFilePath = String(this.post.postFile).split('/').pop() || '';
            console.log(this.post.postFilePath)
            if (String(this.post.postFile).includes("/images/")) {
              // console.log("the File is an image !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
              this.fileType2 = 'image'
            } else if (String(this.post.postFile).includes("/videos/")) {
              // console.log("the File is an video !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
              this.fileType2 = 'video'
            } else {
              this.fileType2 = "unknown"
            }
            this.comments = data.comments
            this.isLoading = false
            this.cd.detectChanges();
            // console.log(`----------post data with id = ${this.postId} : `, data)
          },
          error: (err: Error) => console.error('Post not found:', err)

        });
      }
    })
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
