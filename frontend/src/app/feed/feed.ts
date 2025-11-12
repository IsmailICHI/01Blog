import { Component, OnInit, ChangeDetectorRef, effect, Signal, inject } from '@angular/core';
import { HomePage } from '../home-page/home-page';
import { Post, Posts } from '../services/postsService/posts';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule, NgFor } from '@angular/common';
import { Sidebar } from "../sidebar/sidebar";
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, NavigationEnd, ActivatedRoute, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { Comment, Comments } from '../services/postsService/comment-service';
import { ProfileService } from "../services/profileService/profile-service";
import { } from "../login/login";
// import { LoginData } from '../services/loginService/login-data';
import { AuthService } from "../services/authService/auth-service"


@Component({
  standalone: true,
  selector: 'app-feed',
  imports: [HomePage, CommonModule, Sidebar, ReactiveFormsModule],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class Feed implements OnInit {
  posts: Post[] = [];
  commentsMap: { [postId: number]: Comment[] } = {}; // store comments per post
  postForm: FormGroup;
  commentForm: FormGroup;
  post_id = 0;
  err = '';
  errEmptyPost = '';
  errEmptyCom = '';
  shown = false;
  username = '';
  pfp = '';
  user: string | null = ''
  file!: File;
  fileUrl!: string;
  fileType!: string;
  fileType2!: string;
  isAdmin: boolean = false
  canEdit = false;
  fb = inject(FormBuilder);
  constructor(
    private auth: AuthService,
    private postsService: Posts,
    private commentsService: Comments,
    private profileService: ProfileService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private cd: ChangeDetectorRef // optional, for change detection triggering
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      file: [null]
    });
    this.commentForm = this.fb.group({
      content: ['', Validators.required],
    });
  }
  // useQueryParams() {
  //   this.user = this.activeRoute.snapshot.paramMap.get('user');
  //   // If not found, try query param
  //   if (!this.user) {
  //     this.user = this.activeRoute.snapshot.queryParamMap.get('user');
  //     // console.log("query params in feed = ", this.user)
  //   }
  // }
  ngOnInit(): void {
    this.isAdmin = this.auth.isAdmin();
    // console.log("is the user admin =============>", this.isAdmin)
    // Load posts initially
    this.user = this.auth.getUsername()
    this.getPosts();
    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
      },
      error: (err: any) => {
        console.error('Profile load failed:', err);
      }
    });
    // // Reload posts on route navigation to /feed
    // this.router.events.pipe(
    //   filter(event => event instanceof NavigationEnd)
    // ).subscribe((event: NavigationEnd) => {
    //   if (event.urlAfterRedirects === '/feed') {
    //     this.getPosts();
    //   }
    // });
    this.cd.detectChanges();
  }
  postData(id: Number) {
    this.router.navigate([`/post/${id}`])
  }
  // editPost(id: Number) {
  //   if (this.canEdit) {
  //     this.router.navigate([`/edit/${id}`])
  //   }
  // }
  reportPost(id: Number) {
    this.router.navigate([`/report/${id}`])
  }
  deletePost(id: Number) {
    if (this.isAdmin) {
      this.postsService.deletePostByID(id).subscribe(
        (res: any) => {
          let postDiv = document.getElementById((id).toString())
          console.log("parent !: ", postDiv?.parentElement)
          postDiv?.parentElement?.remove()
          // postDiv?.remove()
        },
        (err) => {
          this.err = err.message
        }
      )
    }
  }
  async getPosts() {
    this.postsService.getFeedPosts().subscribe(
      (res: Post[]) => {
        if (!res) {
          this.err = "No Posts available.";
          this.posts = [];
          this.commentsMap = {};
          this.cd.detectChanges()
          return;
        }
        this.err = '';
        this.posts = res || [];
        this.posts.map((post) => {
          // console.log("post creator image = ", post.post_pfp)
          // console.log("--File in post is = ", String(post.postFile).split('/').pop())
          this.canEdit = this.user == post.creator
          if (post.post_pfp) {
            let temp = post.post_pfp.split("/")
            post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
            post.postFilePath = String(post.postFile).split('/').pop() || '';
          }
          // console.log("post File path ==========================+>", String(post.postFile))
          const fileStr = String(post.postFile);
          if (fileStr.includes("/images/")) {
            // console.log("the File is an image !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
            post.fileType = 'image'
          } else if (fileStr.includes("/videos/")) {
            // console.log("the File is an video !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
            post.fileType = 'video'
          } else {
            post.fileType = "unknown"
          }
          // console.log("-------------------------FileType : ", this.fileType2)
        })
        this.commentsMap = {}; // reset comments map

        // Fetch comments for each post
        this.posts.forEach(post => {
          this.commentsService.getcomments(post.id).subscribe(
            (comments: Comment[]) => {
              this.commentsMap[post.id] = comments || [];
              // console.log("comments map ==> ", this.commentsMap)
              this.commentsMap[post.id].map((comment) => {
                // console.log("comment creator image = ", comment.comment_pfp)
                if (comment.comment_pfp) {
                  let temp = comment.comment_pfp.split("/")
                  comment.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
                }
              })
              this.cd.detectChanges(); // trigger change detection if needed
            },
            err => {
              console.error(`Error loading comments for post ${post.id}:`, err);
            }
          );
        });
        this.err = '';
      },
      err => {
        console.error("Error getting posts from backend: ", err);
        this.err = "Error loading posts.";
      }
    );
  }
  toggleLike(post: Post) {
    if (!post.isLiked) {
      this.postsService.likePost(post.id).subscribe({
        next: (res: any) => {
          post.isLiked = true;
          post.likes += 1;
        },
        error: (err) => console.error(err)
      });
    } else {
      this.postsService.unlikePost(post.id).subscribe({
        next: (res: any) => {
          post.isLiked = false;
          post.likes -= 1;
        },
        error: (err) => console.error(err)
      });
    }
  }
  submitPost() {
    if (this.postForm.invalid) {
      this.errEmptyPost = 'All fields are required!';
      return;
    }
    const post: Post = this.postForm.value;
    // console.log("---new post with file : ", post)
    this.postsService.createPosts(post, this.file).subscribe(
      (newPost: Post) => {
        if (!newPost) {
          this.errEmptyPost = 'Failed to create post!';
          return;
        }
        if (newPost.post_pfp) {
          let temp = newPost.post_pfp.split("/")
          newPost.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
          newPost.postFilePath = String(newPost.postFile).split("/").pop() || ''
        }
        if (newPost.postFilePath.includes("/images/")) {
          newPost.fileType = 'image'
        } else if (newPost.postFilePath.includes("/videos/")) {
          newPost.fileType = 'video'
        } else {
          newPost.fileType = ''
        }
        this.posts.unshift(newPost);
        this.postForm.reset();
        this.fileUrl = ''
        // this.fileType = ''
        this.fileType2 = ''
        this.errEmptyPost = '';
      },
      err => {
        this.errEmptyPost = err.message || 'Something went wrong';
        console.error('Error creating post:', err);
      }
    );
  }

  submitComment(postId: number) {
    if (this.commentForm.invalid) {
      this.errEmptyCom = "Required!";
      return;
    }
    const comment: Comment = this.commentForm.value;
    comment.postId = postId;

    this.commentsService.createComment(comment).subscribe(
      (newComment: Comment) => {
        if (!newComment) {
          this.errEmptyCom = 'Failed to create comment!';
          return;
        }
        if (!this.commentsMap[postId]) {
          this.commentsMap[postId] = [];
        }
        newComment.comment_pfp = this.pfp;
        if (newComment.comment_pfp) {
          let temp = newComment.comment_pfp.split("/")
          newComment.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
        }
        this.commentsMap[postId].unshift(newComment);
        this.commentForm.reset();
        this.errEmptyCom = '';
        this.cd.detectChanges();
      },
      err => {
        this.errEmptyCom = err.message || 'Something went wrong';
        console.error('Error creating comment:', err);
      }
    );
  }

  shownPostId: number | null = null;

  showComment(postId: number) {
    // Toggle comment section for that post
    this.shownPostId = this.shownPostId === postId ? null : postId;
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
