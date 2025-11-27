import { Component, HostListener, OnInit, signal } from '@angular/core';
import { HomePage } from '../home-page/home-page';
import { Post, Posts } from '../services/postsService/posts';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Comment, Comments } from '../services/postsService/comment-service';
import { ProfileService } from '../services/profileService/profile-service';
import { AuthService } from '../services/authService/auth-service';
// import { FriendService } from '../services/friendService/friend-service';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [HomePage, CommonModule, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  // Signals for reactive state
  followers = signal<number>(0);
  following = signal<number>(0);
  posts = signal<Post[]>([]);
  totalPosts = signal<number>(0);
  commentsMap = signal<{
    [postId: number]: {
      comments: Comment[],
      page: number,
      noMore: boolean
    }
  }>({});

  err = signal<string>('');
  errEmptyPost = signal<string>('');
  errEmptyCom = signal<string>('');
  shown = signal<boolean>(false);
  userNotFound = signal<boolean>(false);
  username = signal<string>('');
  filepath = signal<string>('');
  user = signal<string | null>('');
  userQuery = signal<string>('');
  myProfile = signal<boolean>(false);
  canEdit = signal<boolean>(false);
  canDelete = signal<boolean>(false);
  canReport = signal<boolean>(true);
  isAdmin = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  shownPostId = signal<number | null>(null);

  mode = signal<'posts' | 'liked' | 'followers'>('posts');

  myPostsPage = signal<number>(0);
  myPostsSize = signal<number>(5);
  page = signal<number>(0);
  size = signal<number>(5);
  noMorePosts = signal<boolean>(false);
  commentSize = signal<number>(5);
  likedPage = signal<number>(0);
  likedSize = signal<number>(5);

  postForm: FormGroup;
  commentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private postsService: Posts,
    private profileService: ProfileService,
    private commentsService: Comments,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private auth: AuthService
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
    this.commentForm = this.fb.group({
      content: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.user.set(this.auth.getUsername());
    this.isAdmin.set(this.auth.getRole()?.toLowerCase() === 'admin');

    this.activeRoute.params.subscribe(params => {
      this.username.set(params['username']);
      this.userQuery.set(this.activeRoute.snapshot.paramMap.get('username') || '');
      this.myProfile.set(this.user() === this.userQuery());

      this.profileService.getClientData(this.userQuery()).subscribe({
        next: () => {
          this.username.set(this.profileService.username);
          if (this.profileService.filepath) {
            console.log("file path ===> ", this.profileService.filepath)
            this.filepath.set(this.profileService.filepath);
          }
          if (this.userNotFound()) {
            this.userNotFound.set(false);
          }
        },
        error: (err: any) => {
          this.userNotFound.set(true);
        }
      });

      this.profileService.getFollowers(this.userQuery()).subscribe({
        next: (res: any) => {
          this.followers.set(res.length);
        },
        error: (err) => {
          this.err.set(err);
        }
      });

      this.profileService.getFollowings(this.userQuery()).subscribe({
        next: (res: any) => {
          this.following.set(res.length);
        },
        error: (err) => {
          this.err.set(err);
        }
      });
    });

    if (this.mode() === 'posts') {
      this.getMyPosts();
    }
  }

  reportPost(id: Number) {
    if (this.canReport()) {
      this.router.navigate([`/report/post/${id}`]);
    }
  }
  reportUser(username: string) {
    if (!this.myProfile()) {
      this.router.navigate([`/report/user/${username}`]);
    }
  }
  editPost(id: Number) {
    if (this.canEdit()) {
      this.router.navigate([`/edit/${id}`]);
    }
  }

  deletePost(id: Number) {
    this.postsService.deletePostByID(id).subscribe(
      (res: any) => {
        const postDiv = document.getElementById(id.toString());
        postDiv?.remove();
      },
      (err) => {
        this.err.set(err.message);
      }
    );
  }

  getFollowingPosts() {
    this.canEdit.set(false);
    this.canReport.set(true);
    this.canDelete.set(false);

    this.postsService.getFeedPosts(this.page(), this.size()).subscribe({
      next: (res: any) => {
        if (!res || res.content.length === 0) {
          this.err.set("No Posts available.");
          return;
        }

        const currentPosts = this.posts();
        this.posts.set([...currentPosts, ...res.content]);
        this.err.set('');
        this.page.update(p => p + 1);

        if (this.page() >= res.totalPages) {
          this.noMorePosts.set(true);
        }

        this.posts.update(posts => posts.map(post => {
          if (post.post_pfp) {

            const temp = post.post_pfp.split("/");
            post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1];
            post.postFilePath = String(post.postFile).split("/").pop() || '';
          }

          const fileStr = String(post.postFile);
          if (fileStr.includes("/images/")) {
            post.fileType = 'image';
          } else if (fileStr.includes("/videos/")) {
            post.fileType = 'video';
          } else {
            post.fileType = "unknown";
          }
          return post;
        }));
      },
      error: (err) => {
        this.err.set(err);
      }
    });
  }

  getMyPosts() {
    this.canReport.set(false);
    this.canEdit.set(true);
    this.canDelete.set(true);

    this.postsService.getProfilePosts(this.userQuery(), this.myPostsPage(), this.myPostsSize()).subscribe(
      (res: any) => {
        if (!res || (Array.isArray(res) && res.length === 0) || (!res.content || res.content.length === 0)) {
          this.err.set("No Posts available.");
          return;
        }

        const currentPosts = this.posts();
        this.posts.set([...currentPosts, ...res.content]);
        this.myPostsPage.update(p => p + 1);

        if (this.myPostsPage() >= res.totalPages) {
          this.noMorePosts.set(true);
        }

        this.err.set('');
        this.posts.update(posts => posts.map(post => {
          const temp = post.post_pfp.split("/");
          post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1];
          post.postFilePath = String(post.postFile).split("/").pop() || '';

          const fileStr = String(post.postFile);
          if (fileStr.includes("/images/")) {
            post.fileType = 'image';
          } else if (fileStr.includes("/videos/")) {
            post.fileType = 'video';
          } else {
            post.fileType = "unknown";
          }
          return post;
        }));

        if (res) {
          this.totalPosts.set(res.totalElements);
        }
        this.isLoading.set(false);
      },
      err => {
        this.isLoading.set(true);
        this.err.set("Error loading posts.");
      }
    );
  }

  getComments(post: Post) {
    const currentMap = this.commentsMap();

    if (!currentMap[post.id]) {
      currentMap[post.id] = {
        comments: [],
        page: 0,
        noMore: false,
      };
      this.commentsMap.set({ ...currentMap });
    }

    const info = currentMap[post.id];
    if (info.noMore) return;

    this.commentsService.getcomments(post.id, info.page, this.commentSize()).subscribe({
      next: (res: any) => {
        if (!res.content || res.content.length === 0) {
          info.noMore = true;
          this.commentsMap.set({ ...currentMap });
          return;
        }

        info.comments.push(...res.content);
        info.page++;

        if (info.page >= res.totalPages) {
          info.noMore = true;
        }

        info.comments = info.comments.map((c) => {
          if (c.comment_pfp) {
            const temp = c.comment_pfp.split('/');
            c.comment_pfp = 'app-uploads/pfp/' + temp[temp.length - 1];
          }
          return c;
        });

        this.commentsMap.set({ ...currentMap });
      },
      error: (err) => {
        console.error('Error loading comments:', err);
      },
    });
  }

  onCommentsScroll(post: Post, container: HTMLElement): void {
    const scrollPosition = container.scrollTop + container.clientHeight;
    const scrollHeight = container.scrollHeight;

    if (scrollPosition >= scrollHeight - 50) {
      this.getComments(post);
    }
  }

  getLikedByMe() {
    this.postsService.getLikedPosts(this.likedPage(), this.likedSize()).subscribe({
      next: (res: any) => {
        const currentPosts = this.posts();
        this.posts.set([...currentPosts, ...res.content]);
        this.err.set('');
        this.likedPage.update(p => p + 1);

        if (this.likedPage() >= res.totalPages) {
          this.noMorePosts.set(true);
        }

        this.posts.update(posts => posts.map(post => {
          post.liked = true;
          const temp = post.post_pfp.split("/");
          post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1];
          post.postFilePath = String(post.postFile).split("/").pop() || '';

          const fileStr = String(post.postFile);
          if (fileStr.includes("/images/")) {
            post.fileType = 'image';
          } else if (fileStr.includes("/videos/")) {
            post.fileType = 'video';
          } else {
            post.fileType = "unknown";
          }
          return post;
        }));
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  toggleLike(post: Post) {
    this.postsService.toggleLike(post);
  }

  submitComment(postId: number) {
    if (this.commentForm.invalid) {
      this.errEmptyCom.set("Required!");
      return;
    }

    const comment: Comment = this.commentForm.value;
    comment.postId = postId;

    this.commentsService.createComment(comment).subscribe(
      (newComment: Comment) => {
        if (!newComment) {
          this.errEmptyCom.set('Failed to create comment!');
          return;
        }

        const currentMap = this.commentsMap();
        if (!currentMap[postId]) {
          return;
        }

        currentMap[postId].comments.unshift(newComment);
        this.commentsMap.set({ ...currentMap });
        this.commentForm.reset();
        this.errEmptyCom.set('');
      },
      err => {
        this.errEmptyCom.set(err.message || 'Something went wrong');
        console.error('Error creating comment:', err);
      }
    );
  }

  switchModeToMyPosts() {
    if (this.mode() === 'posts') return;

    this.mode.set('posts');
    this.posts.set([]);
    this.myPostsPage.set(0);
    this.noMorePosts.set(false);
    this.err.set('');
    this.getMyPosts();
  }

  switchToFollowers() {
    if (this.mode() === 'followers') return;

    this.mode.set('followers');
    this.posts.set([]);
    this.page.set(0);
    this.noMorePosts.set(false);
    this.err.set('');
    this.getFollowingPosts();
  }

  switchToLiked() {
    if (this.mode() === 'liked') return;

    this.mode.set('liked');
    this.posts.set([]);
    this.likedPage.set(0);
    this.noMorePosts.set(false);
    this.err.set('');
    this.getLikedByMe();
  }

  showComment(postId: number, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    this.shownPostId.set(this.shownPostId() === postId ? null : postId);

    const post = this.posts().find((p) => p.id === postId);
    if (post && this.shownPostId() === postId) {
      this.getComments(post);
    }
  }

  @HostListener('window:scroll', [])
  onWindowScrollMyPosts(): void {
    const scrollPosition = window.pageYOffset + window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollPosition >= documentHeight - 400 && !this.noMorePosts()) {
      this.loadMore();
    }
  }

  loadMore() {
    if (this.mode() === 'followers') {
      this.getFollowingPosts();
    } else if (this.mode() === 'liked') {
      this.getLikedByMe();
    } else {
      this.getMyPosts();
    }
  }

  dateFormatter(time: string | number | Date): string {
    const now = new Date();
    const then = new Date(time);
    const diffInMs = now.getTime() - then.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMs < 1) return "just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }
}




// import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
// import { HomePage } from '../home-page/home-page';
// import { Post, Posts } from '../services/postsService/posts';
// import { CommonModule } from '@angular/common';
// import { ActivatedRoute, NavigationEnd, ParamMap, Router } from '@angular/router';
// import { filter } from 'rxjs';
// import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
// import { Comment, Comments } from '../services/postsService/comment-service';
// import { ProfileService } from '../services/profileService/profile-service';
// import { AuthService } from '../services/authService/auth-service';
// import { FriendService } from '../services/friendService/friend-service';
// // import { FriendService } from '../services/friendService/friend-service';
// @Component({
//   standalone: true,
//   selector: 'app-profile',
//   imports: [HomePage, CommonModule, ReactiveFormsModule],
//   templateUrl: './profile.html',
//   styleUrl: './profile.css'
// })

// export class Profile implements OnInit {
//   followers = 0;
//   following = 0;
//   posts: Post[] = [];
//   Totalposts = 0;
//   commentsMap: {
//     [postId: number]: {
//       comments: Comment[],
//       page: number,
//       noMore: boolean
//     }
//   } = {};// store comments per post
//   postForm: FormGroup;
//   commentForm: FormGroup;
//   post_id = 0;
//   err = '';
//   errEmptyPost = '';
//   errEmptyCom = '';
//   shown = false;
//   userNotFound = false;
//   username = '';
//   filepath = '';
//   user: string | null = ''
//   userQuery = ''
//   myProfile = false;
//   canEdit = false;
//   canDelete = false;
//   canReport = true;
//   isAdmin = false;
//   isLoading = false

//   /********** */
//   mode: 'posts' | 'liked' | 'followers' = 'posts';
//   // mode = '';
//   /********** */

//   myPostsPage = 0
//   myPostsSize = 5
//   // myPostsNoMore = false
//   /********* */
//   page = 0
//   size = 5
//   noMorePosts = false
//   commentSize = 5
//   /********** */
//   LikedPage = 0
//   LikedSize = 5
//   /*********** */
//   constructor(
//     private fb: FormBuilder,
//     private postsService: Posts,
//     private profileService: ProfileService,
//     private commentsService: Comments,
//     private router: Router,
//     private activeRoute: ActivatedRoute,
//     private cd: ChangeDetectorRef, // optional, for change detection triggering
//     private auth: AuthService
//   ) {
//     this.postForm = this.fb.group({
//       title: ['', Validators.required],
//       content: ['', Validators.required],
//     });
//     this.commentForm = this.fb.group({
//       content: ['', Validators.required],
//     });
//   }

//   ngOnInit(): void {
//     // this.useQueryParams();
//     // Load posts initially
//     this.user = this.auth.getUsername()
//     this.isAdmin = this.auth.getRole()?.toLowerCase() == 'admin';
//     this.canEdit = this.user == this.userQuery
//     // this.getProfileData();
//     // this.cd.detectChanges();
//     this.activeRoute.params.subscribe(params => {
//       this.username = params['username'];
//       // console.log('Profile changed to:', this.username);
//       // const currentRoute = this.activeRoute.snapshot.routeConfig?.path;
//       this.userQuery = this.activeRoute.snapshot.paramMap.get('username') || '';
//       this.myProfile = this.user == this.userQuery;
//       this.profileService.getClientData(this.userQuery).subscribe({
//         next: () => {
//           this.username = this.profileService.username;
//           this.filepath = this.profileService.filepath;
//           if (this.userNotFound) {
//             this.userNotFound = false
//           }
//           this.cd.detectChanges()
//         },
//         error: (err: any) => {
//           this.userNotFound = true;
//           // console.error('Profile load failed:', err);
//         }
//       });
//       console.log("this.userQuery ========================================================+>", this.userQuery);
//       this.profileService.getFollowers(this.userQuery).subscribe({

//         next: (res: any) => {
//           console.log("res get Followers ===>", res)
//           this.followers = res.length
//           this.cd.detectChanges()
//         },
//         error: (err) => {
//           this.err = err
//           // console.error("error in getting followings => ", err)
//         }
//       })
//       this.profileService.getFollowings(this.userQuery).subscribe({
//         next: (res: any) => {
//           console.log("res get Followings ===>", res)
//           this.following = res.length
//           this.cd.detectChanges()
//         },
//         error: (err) => {
//           // console.error("error in getting followings => ", err)
//           this.err = err
//         }
//       })
//     });
//     if (this.mode == 'posts') {
//       this.getMyPosts()
//       this.cd.detectChanges()
//     }
//     // this.getFollowingPosts()
//     this.cd.detectChanges();
//   }
//   // getProfileData() {

//   // }
//   reportPost(id: Number) {
//     if (this.canReport) {
//       this.router.navigate([`/report/${id}`])
//     }
//   }
//   editPost(id: Number) {
//     if (this.canEdit) {
//       this.router.navigate([`/edit/${id}`])
//     }
//   }
//   deletePost(id: Number) {
//     console.log("----------------------DELETE POST TRIGERRED----------------------")
//     this.postsService.deletePostByID(id).subscribe(
//       (res: any) => {
//         let postDiv = document.getElementById((id).toString())
//         // console.log("parent !: ", postDiv?.parentElement)
//         // postDiv?.parentElement?.remove()
//         postDiv?.remove()
//       },
//       (err) => {
//         this.err = err.message
//       }
//     )
//   }
//   getFollowingPosts() {
//     console.log("XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX-GET PROFILE TRIGGERED-XXXXXXXXXXXXXXXXXX");
//     // this.mode = 'followers'
//     this.canEdit = false
//     this.canReport = true
//     this.canDelete = false

//     // console.log()
//     // this.canEdit = false
//     this.postsService.getFeedPosts(this.page, this.size).subscribe({
//       next: (res: any) => {
//         console.log("get Follow posts ", res.content)
//         if (!res || res.content.length == 0) {
//           this.err = "No Posts available.";
//           this.cd.detectChanges()
//           return;
//         }
//         // console.log("res in profile", res);
//         this.posts.push(...res.content)
//         this.err = ''
//         this.page++
//         if (this.page >= res.totalPages) {
//           this.noMorePosts = true
//         }
//         console.log("this.posts in the profile (get Followers Posts ) ===> ", this.posts);

//         this.posts.map((post) => {
//           // console.log("post creator image in profile = ", post.post_pfp)
//           let temp = post.post_pfp.split("/")
//           post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
//           // console.log("post.postFilePath ========+++>", post.postFile);
//           post.postFilePath = String(post.postFile).split("/").pop() || ''

//           const fileStr = String(post.postFile);
//           if (fileStr.includes("/images/")) {
//             // console.log("the File is an image !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!", String(post.postFile))
//             post.fileType = 'image'
//           } else if (fileStr.includes("/videos/")) {
//             // console.log("the File is an video !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!", String(post.postFile))
//             post.fileType = 'video'
//           } else {
//             post.fileType = "unknown"
//           }
//         })
//         this.cd.detectChanges()
//       },
//       error: (err) => {
//         this.err = err
//       }
//     })
//     this.cd.detectChanges()

//   }
//   getMyPosts() {
//     console.log("GET POSTS TRIGGERED !!!!!!!!!!!!!!!!!!!!!!!!!");
//     // this.mode = 'posts'
//     this.canReport = false
//     this.canEdit = true
//     this.canDelete = true
//     this.postsService.getProfilePosts(this.userQuery, this.myPostsPage, this.myPostsSize).subscribe(
//       (res: any) => {
//         console.log("get My posts ", res)
//         if (!res
//           || (Array.isArray(res) && res.length == 0)
//           || (!res.content || res.content.length == 0)) {
//           this.err = "No Posts available.";
//           this.cd.detectChanges()
//           return;
//         }
//         this.posts.push(...res.content);
//         console.log("<======== My posts =======++>", this.posts)

//         this.myPostsPage++
//         if (this.myPostsPage >= res.totalPages) {
//           this.noMorePosts = true
//         }
//         this.err = ''
//         this.posts.map((post) => {
//           let temp = post.post_pfp.split("/")
//           post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
//           post.postFilePath = String(post.postFile).split("/").pop() || ''

//           const fileStr = String(post.postFile);
//           if (fileStr.includes("/images/")) {
//             post.fileType = 'image'
//           } else if (fileStr.includes("/videos/")) {
//             post.fileType = 'video'
//           } else {
//             post.fileType = "unknown"
//           }
//         })
//         if (res) {
//           this.Totalposts = res.totalElements;
//         }
//         this.isLoading = false
//         // this.err = '';
//       },
//       err => {
//         // console.error("Error getting posts from backend: ", err);
//         this.isLoading = true
//         this.err = "Error loading posts.";
//       }
//     );
//     this.cd.detectChanges()

//   }
//   getComments(post: Post) {
//     if (!this.commentsMap[post.id]) {
//       this.commentsMap[post.id] = {
//         comments: [],
//         page: 0,
//         noMore: false,
//       };
//     }

//     const info = this.commentsMap[post.id];
//     if (info.noMore) return;

//     this.commentsService
//       .getcomments(post.id, info.page, this.commentSize)
//       .subscribe({
//         next: (res: any) => {
//           if (!res.content || res.content.length === 0) {
//             info.noMore = true;
//             return;
//           }

//           info.comments.push(...res.content);
//           info.page++;

//           if (info.page >= res.totalPages) {
//             info.noMore = true;
//           }

//           info.comments = info.comments.map((c) => {
//             if (c.comment_pfp) {
//               const temp = c.comment_pfp.split('/');
//               c.comment_pfp =
//                 'app-uploads/pfp/' + temp[temp.length - 1];
//             }
//             return c;
//           });

//           this.cd.detectChanges();
//         },
//         error: (err) => {
//           console.error('Error loading comments:', err);
//         },
//       });
//   }
//   onCommentsScroll(post: Post, container: HTMLElement): void {
//     const scrollPosition =
//       container.scrollTop + container.clientHeight;
//     const scrollHeight = container.scrollHeight;

//     if (scrollPosition >= scrollHeight - 50) {
//       this.getComments(post);
//     }
//   }
//   getLikedByMe() {
//     // this.mode = 'liked'
//     this.postsService.getLikedPosts(this.LikedPage, this.LikedSize).subscribe({
//       next: (res: any) => {
//         console.log("liked posts ====>", res);
//         // this.posts = res
//         // if (this.posts && this.posts.length > 0 && Array.isArray(this.posts)) {
//         // this.posts.reverse()
//         // }
//         console.log("res in profile", res);
//         this.posts.push(...res.content)
//         this.err = ''
//         this.LikedPage++
//         if (this.LikedPage >= res.totalPages) {
//           this.noMorePosts = true
//         }
//         this.posts.map((post) => {
//           // console.log("post creator image in profile = ", post.post_pfp)
//           post.liked = true
//           let temp = post.post_pfp.split("/")
//           post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
//           // console.log("post.postFilePath ========+++>", post.postFile);
//           post.postFilePath = String(post.postFile).split("/").pop() || ''

//           const fileStr = String(post.postFile);
//           if (fileStr.includes("/images/")) {
//             // console.log("the File is an image !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!", String(post.postFile))
//             post.fileType = 'image'
//           } else if (fileStr.includes("/videos/")) {
//             // console.log("the File is an video !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!", String(post.postFile))
//             post.fileType = 'video'
//           } else {
//             post.fileType = "unknown"
//           }
//         })
//         this.cd.detectChanges()
//       },
//       error: (err) => {
//         console.error(err)
//       }
//     })
//     this.cd.detectChanges()

//   }

//   toggleLike(post: Post) {
//     this.postsService.toggleLike(post)
//   }
//   submitComment(postId: number) {
//     if (this.commentForm.invalid) {
//       this.errEmptyCom = "Required!";
//       return;
//     }
//     const comment: Comment = this.commentForm.value;
//     comment.postId = postId;

//     this.commentsService.createComment(comment).subscribe(
//       (newComment: Comment) => {
//         if (!newComment) {
//           this.errEmptyCom = 'Failed to create comment!';
//           return;
//         }
//         if (!this.commentsMap[postId]) {
//           return
//         }
//         this.commentsMap[postId].comments.unshift(newComment);
//         this.commentForm.reset();
//         this.errEmptyCom = '';
//       },
//       err => {
//         this.errEmptyCom = err.message || 'Something went wrong';
//         console.error('Error creating comment:', err);
//       }
//     );
//   }
//   switchModeToMyPosts() {
//     console.log("Mode switched XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX")
//     if (this.mode === 'posts') return; // Already in this mode

//     this.mode = 'posts'
//     this.posts = [] // Reset posts
//     this.myPostsPage = 0 // Reset pagination
//     this.noMorePosts = false // Reset flag
//     this.err = ''
//     this.getMyPosts()
//   }

//   switchToFollowers() {
//     console.log("Mode switched YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYyy")
//     if (this.mode === 'followers') return; // Already in this mode

//     this.mode = 'followers'
//     this.posts = [] // Reset posts
//     this.page = 0 // Reset pagination
//     this.noMorePosts = false // Reset flag
//     this.err = ''
//     this.getFollowingPosts()
//   }

//   switchToLiked() {
//     console.log("Mode switched ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ")
//     if (this.mode === 'liked') return; // Already in this mode

//     this.mode = 'liked'
//     this.posts = [] // Reset posts
//     this.LikedPage = 0 // Reset pagination
//     this.noMorePosts = false // Reset flag
//     this.err = ''
//     this.getLikedByMe()
//   }
//   shownPostId: number | null = null;
//   showComment(postId: number, event?: MouseEvent) {
//     if (event) {
//       event.stopPropagation();
//       event.preventDefault();
//     }
//     this.shownPostId =
//       this.shownPostId === postId ? null : postId;

//     const post = this.posts.find((p) => p.id === postId);
//     if (post && this.shownPostId === postId) {
//       this.getComments(post);
//     }
//   }
//   // infinite scroll des posts
//   @HostListener('window:scroll', [])
//   onWindowScrollMyPosts(): void {
//     const scrollPosition =
//       window.pageYOffset + window.innerHeight;
//     const documentHeight =
//       document.documentElement.scrollHeight;

//     if (
//       scrollPosition >= documentHeight - 400 &&
//       !this.noMorePosts
//     ) {
//       this.LoadMore();
//     }
//   }
//   //Helpers 

//   LoadMore() {
//     if (this.mode == 'followers') {
//       this.getFollowingPosts()
//     } else if (this.mode == 'liked') {
//       console.log("Mode switched YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY")
//       this.getLikedByMe()
//     } else {
//       this.getMyPosts()
//     }
//   }

//   dateFormatter(time: string | number | Date): string {
//     const now = new Date();
//     const then = new Date(time);
//     const diffInMs = now.getTime() - then.getTime();
//     const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
//     const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
//     const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

//     if (diffInMinutes < 1) return "just now";
//     if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
//     if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
//     return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
//   }
// }

