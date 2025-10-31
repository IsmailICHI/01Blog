import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HomePage } from '../home-page/home-page';
import { Post, Posts } from '../services/postsService/posts';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, ParamMap, Router } from '@angular/router';
import { filter } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Comment, Comments } from '../services/postsService/comment-service';
import { ProfileService } from '../services/profileService/profile-service';
@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [HomePage, CommonModule, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})

export class Profile implements OnInit {
  followers = 300;
  following = 1000;
  posts: Post[] = [];
  Totalposts = 0;
  commentsMap: { [postId: number]: Comment[] } = {}; // store comments per post
  postForm: FormGroup;
  commentForm: FormGroup;
  post_id = 0;
  err = '';
  errEmptyPost = '';
  errEmptyCom = '';
  shown = false;
  userNotFound = false;
  // userIs = '';
  // userData ;
  username = '';
  filepath = '';
  user: string | null = ''

  constructor(
    private fb: FormBuilder,
    private postsService: Posts,
    private profileService: ProfileService,
    private commentsService: Comments,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private cd: ChangeDetectorRef // optional, for change detection triggering
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
    this.commentForm = this.fb.group({
      content: ['', Validators.required],
    });
  }
  useQueryParams() {

    this.activeRoute.queryParamMap.subscribe((params: ParamMap) => {
      // console.log('Query parameter "myParam" changed to:', params.get('myParam'));
      // You can access all query parameters using params.keys and params.get()
      params.keys.forEach(key => {
        this.user = params.get(key)
        // console.log(`key is : ${key}: ${params.get(key)}`);
      });
    });
    // If not found, try query param
    // if (!this.user) {
    //   // this.user = this.activeRoute.params('user');
    //   console.log("query params = ", this.user)
    // }
  }
  ngOnInit(): void {
    this.useQueryParams();
    // Load posts initially
    this.getPosts();
    // this.getProfileData();
    // this.cd.detectChanges();
    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.filepath = this.profileService.filepath;
      },
      error: (err) => {
        this.userNotFound = true;
        console.error('Profile load failed:', err);
      }
    });
    // console.log("not found ? ==> ", this.userNotFound)
    // Reload posts on route navigation to /feed
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      if (event.urlAfterRedirects === '/feed') {
        this.getPosts();
      }
    });
  }
  // getProfileData() {

  // }


  getPosts() {
    this.postsService.getPosts().subscribe(
      (res: Post[]) => {
        if (!res) {
          this.err = "No Posts available.";
          this.posts = [];
          this.commentsMap = {};
          return;
        }
        this.posts = res;
        // this.cd.detectChanges();
        this.posts.map((post) => {
          // console.log("post creator image in profile = ", post.post_pfp)
          let temp = post.post_pfp.split("/")
          post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
        })
        this.Totalposts = this.posts.length;
        this.commentsMap = {}; // reset comments map

        // Fetch comments for each post
        this.posts.forEach(post => {
          this.commentsService.getcomments(post.id).subscribe(
            (comments: Comment[]) => {
              this.commentsMap[post.id] = comments || [];
              // console.log("comments map ==> ", this.commentsMap)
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

  // submitPost() {
  //   if (this.postForm.invalid) {
  //     this.errEmptyPost = 'All fields are required!';
  //     return;
  //   }
  //   const post: Post = this.postForm.value;

  //   this.postsService.createPosts(post, null).subscribe(
  //     (newPost: Post) => {
  //       if (!newPost) {
  //         this.errEmptyPost = 'Failed to create post!';
  //         return;
  //       }
  //       this.posts.unshift(newPost);
  //       let temp = newPost.post_pfp.split("/")
  //       newPost.post_pfp = "app-uploads/" + temp[temp.length - 1]
  //       this.postForm.reset();
  //       this.errEmptyPost = '';
  //     },
  //     err => {
  //       this.errEmptyPost = err.message || 'Something went wrong';
  //       console.error('Error creating post:', err);
  //     }
  //   );
  // }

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
        this.commentsMap[postId].unshift(newComment);
        this.commentForm.reset();
        this.errEmptyCom = '';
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
  dateFormatter(time: string | number | Date): string {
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
