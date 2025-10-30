import { Component, OnInit, ChangeDetectorRef, effect, Signal } from '@angular/core';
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
  constructor(
    private auth: AuthService,
    private fb: FormBuilder,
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
  useQueryParams() {
    this.user = this.activeRoute.snapshot.paramMap.get('user');
    // If not found, try query param
    if (!this.user) {
      this.user = this.activeRoute.snapshot.queryParamMap.get('user');
      console.log("query params in feed = ", this.user)
    }
  }
  ngOnInit(): void {
    this.cd.detectChanges();
    this.isAdmin = this.auth.isAdmin();
    console.log("is the user admin =============>", this.isAdmin)
    // Load posts initially
    this.getPosts();
    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
      },
      error: (err) => {
        console.error('Profile load failed:', err);
      }
    });
    // Reload posts on route navigation to /feed
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      if (event.urlAfterRedirects === '/feed') {
        this.getPosts();
      }
    });
  }
  postData(id: Number) {
    console.log(55555555555555555555555555555555555555555555555);

    this.router.navigate([`/post/${id}`])
  }
  async getPosts() {
    this.postsService.getPosts().subscribe(
      (res: Post[]) => {
        if (!res) {
          this.err = "No Posts available.";
          this.posts = [];
          this.commentsMap = {};
          return;
        }
        this.err = '';
        this.posts = res;
        this.posts.map((post) => {
          // console.log("post creator image = ", post.post_pfp)
          // console.log("--File in post is = ", String(post.postFile).split('/').pop())
          let temp = post.post_pfp.split("/")
          post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
          post.postFilePath = String(post.postFile).split('/').pop() || '';
          console.log("post File path ==========================+>", String(post.postFile))
          const fileStr = String(post.postFile);
          if (fileStr.includes("/images/")) {
            console.log("the File is an image !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
            post.fileType = 'image'
          } else if (fileStr.includes("/videos/")) {
            console.log("the File is an video !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
            post.fileType = 'video'
          } else {
            post.fileType = "unknown"
          }
          console.log("-------------------------FileType : ", this.fileType2)
        })
        this.commentsMap = {}; // reset comments map

        // Fetch comments for each post
        this.posts.forEach(post => {
          this.commentsService.getcomments(post.id).subscribe(
            (comments: Comment[]) => {
              this.commentsMap[post.id] = comments || [];
              console.log("comments map ==> ", this.commentsMap)
              this.commentsMap[post.id].map((comment) => {
                console.log("comment creator image = ", comment.comment_pfp)
                let temp = comment.comment_pfp.split("/")
                comment.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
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
  onFileChange(event: any): void {
    const file = event.target.files[0]; // Get the first file selected
    if (file) {
      this.file = file;
      this.postForm.patchValue({
        file: file
      });
      this.postForm.get('file')?.updateValueAndValidity();
      this.fileUrl = URL.createObjectURL(this.file);
      // Determine type
      if (this.isImage(file.name)) {
        this.fileType = 'image';
      } else if (this.isVideo(file.name)) {
        this.fileType = 'video';
      } else {
        this.fileType = 'unknown';
      }

      // Generate preview using createObjectURL
      if (this.fileType !== 'unknown') {
        this.fileUrl = URL.createObjectURL(file);
      }
    }
  }
  submitPost() {
    if (this.postForm.invalid) {
      this.errEmptyPost = 'All fields are required!';
      return;
    }
    const post: Post = this.postForm.value;
    console.log("---new post with file : ", post)
    this.postsService.createPosts(post, this.file).subscribe(
      (newPost: Post) => {
        if (!newPost) {
          this.errEmptyPost = 'Failed to create post!';
          return;
        }
        let temp = newPost.post_pfp.split("/")
        newPost.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
        newPost.postFilePath = String(newPost.postFile).split("/").pop() || ''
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
        this.cd.detectChanges();

        let temp = newComment.comment_pfp.split("/")
        newComment.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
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
  deletePost() {

  }
  isImage(url: string) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  }

  isVideo(url: string) {
    return /\.(mp4|webm|ogg|mov|avi)$/i.test(url);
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


// import { ChangeDetectorRef, Component } from '@angular/core';
// import { HomePage } from '../home-page/home-page';
// import { Post, Posts } from '../services/postsService/posts';
// import { ReactiveFormsModule, Validators } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { Sidebar } from "../sidebar/sidebar";
// import { FormBuilder, FormGroup } from '@angular/forms';
// import { NavigationEnd, Router } from '@angular/router';
// import { filter } from 'rxjs';
// import { Comment, Comments } from '../services/postsService/comment-service';
// @Component({
//   standalone: true,
//   selector: 'app-feed',
//   imports: [HomePage, CommonModule, Sidebar, ReactiveFormsModule],
//   templateUrl: './feed.html',
//   styleUrl: './feed.css'
// })
// export class Feed {
//   posts: Post[] = [];
//   comments: Comment[] = [];
//   postForm: FormGroup;
//   commentForm: FormGroup;
//   post_id = 0;
//   err = '';
//   errEmptyPost = '';
//   errEmptyCom = '';
//   shown = false;
//   constructor(private fb: FormBuilder,
//     private postsService: Posts,
//     private commentsService: Comments,
//     private router: Router,
//     private cd: ChangeDetectorRef
//   ) {
//     this.postForm = this.fb.group({
//       title: ['', Validators.required],
//       content: ['', Validators.required],
//       // creator: ['']
//     });
//     this.commentForm = this.fb.group({
//       content: ['', Validators.required],
//       // creator: ['']
//     });
//   };
//   //============get posts===================//
//   getPosts() {
//     this.postsService.getPosts().subscribe(
//       (res: Post[]) => {
//         if (!res) {
//           this.err = "No Posts available.";
//         } else {
//           this.posts = res;
//           this.cd.detectChanges();
//           for (let post of this.posts) {
//             this.commentsService.getcomments(post.id).subscribe(
//               async (resp: Comment[]) => {
//                 try {
//                   if (!resp) {
//                     this.err = "No comments available.";
//                   } else {
//                     this.comments = resp
//                     console.log(`comment for post = ${post.id} are `, this.comments)
//                   }
//                 } catch (error) {
//                   console.error(error);
//                 }
//               },
//               (err) => {
//                 setTimeout(() => this.err = err.message
//                   || 'Something went wrong');
//                 console.error('Error in getting comments:', err)
//               }
//             );
//           }
//         }
//         console.log("posts ===> ", res)
//       },
//       (err) => {
//         console.error("error getting posts from backend: ", err);
//       }
//     )
//   }
//   ngOnInit(): void {
//     // this.getPosts(); // <-- important
//     this.router.events.pipe(
//       filter(event => event instanceof NavigationEnd)
//     ).subscribe((event: NavigationEnd) => {
//       if (event.urlAfterRedirects === '/feed') {
//         this.getPosts();
//       }
//     });
//     // this.router.url.subscribe(() => {
//     //   this.getPosts();
//     // });
//   };
//   //============create posts===================//

//   submitPost() {
//     const formData = this.postForm.value;
//     const post: Post = formData;

//     console.log("create posts ==> ", post)
//     this.postsService.createPosts(post).subscribe(
//       async (newPost: any) => {
//         try {
//           if (!newPost) {
//             this.errEmptyPost = 'field required!'
//             return
//           }
//           this.post_id = newPost.id;
//           this.err = ''
//           console.log('Post created:', newPost)
//           // Add to top of posts feed
//           this.posts.unshift(newPost); // or use `post` if `res` has no structure

//           // Clear the form
//           this.postForm.reset();

//         } catch (error) {
//           console.error(error);
//         }
//       },
//       (err) => {
//         setTimeout(() => this.err = err.message
//           || 'Something went wrong');
//         console.error('Error:', err)
//       }
//     );
//   }
//   //============create comment===================//

//   submitComment(postID: number) {

//     const formData = this.commentForm.value;
//     if (!formData || formData == "") {
//       this.err = "Insert somthing.."
//       return
//     }
//     const comment: Comment = formData;
//     comment.postId = postID;
//     console.log("create comment ==> ", comment)
//     this.commentsService.createComment(comment).subscribe(
//       (newComment: any) => {
//         if (!newComment) {
//           this.errEmptyCom = 'field required!'
//           // return
//           // break
//         }
//         this.err = ''
//         console.log('comments created:', newComment)
//         // console.log("post id ==> ", this.postId)
//         // Add to top of posts feed
//         this.comments.unshift(newComment); // or use `post` if `res` has no structure

//         // Clear the form
//         this.commentForm.reset();
//       },
//       (err) => {
//         setTimeout(() => this.err = err.message
//           || 'Something went wrong');
//         console.error('Error:', err)
//       }
//     );
//   }
//   showComment() {
//     this.shown = !this.shown
//   }


//   dateFormatter(time: string | number | Date): string {
//     const now = new Date();
//     const then = new Date(time);

//     const diffInMs = now.getTime() - then.getTime();
//     const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
//     const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
//     const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

//     if (diffInMinutes < 1) {
//       return "just now";
//     } else if (diffInMinutes < 60) {
//       return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
//     } else if (diffInHours < 24) {
//       return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
//     } else {
//       return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
//     }
//   }


// }
