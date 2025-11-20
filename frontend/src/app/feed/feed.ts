import { Component, OnInit, ChangeDetectorRef, effect, Signal, inject, HostListener, ElementRef, ViewChild } from '@angular/core';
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
  selector: 'app-feed',
  imports: [HomePage, CommonModule, Sidebar, ReactiveFormsModule],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class Feed implements OnInit {
  posts: Post[] = [];
  liked = false
  // commentsMap: { [postId: number]: Comment[] } = {}; // store comments per post
  commentsMap: {
    [postId: number]: {
      comments: Comment[],
      page: number,
      noMore: boolean
    }
  } = {};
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
  isLoading = false
  fb = inject(FormBuilder);

  //pagination
  postPage = 0
  commentPage = 0
  postSize = 5
  commentSize = 5
  noMorePosts = false
  noMoreComments = false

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
  ngOnInit(): void {
    this.isAdmin = this.auth.getRole()?.toLocaleLowerCase() == 'admin';
    console.log("is the user admin =============>", this.isAdmin)
    // Load posts initially
    this.user = this.auth.getUsername()
    this.getPosts();
    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
        this.isLoading = false
        this.cd.detectChanges()
      },
      error: (err: any) => {
        this.isLoading = true
        // console.error('Profile load failed:', err);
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
    this.postsService.getFeedPosts(this.postPage, this.postSize).subscribe(
      {
        next: (res: any) => {

          if (!res || res.length == 0) {
            this.err = "No Posts available.";
            this.posts = [];
            this.commentsMap = {};
            this.cd.detectChanges()
            return;
          }
          console.log('posts res ===========+++>', res)
          this.err = '';
          if (res.content && res.content.length > 0) {
            this.posts.push(...res.content); // append to existing posts
            console.log("res.totalPages ======================++>", res.totalPages);

            this.postPage++;
            if (this.postPage >= res.totalPages) {
              console.log("res.pages ======================++>", this.postPage);
              this.noMorePosts = true
            }
            console.log("<==================>post after fetch ==================>\n", res)
          }
          this.isLoading = false;
          if (Array.isArray(res)) {
            this.posts = res || [];
            this.posts.reverse()
          }
          console.log(res)
          if (this.posts.length == 0) {
            this.err = "No posts available."
            this.cd.detectChanges()
            return;
          }
          this.posts.map((post) => {
            // console.log("post creator image = ", post.post_pfp)
            // console.log("--File in post is = ", String(post.postFile).split('/').pop())
            console.log("post is liked ? ", post.liked)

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
            // this.getComments(post)
          })
          // this.commentsMap = {}; // reset comments map
          // Fetch comments for each post
          this.isLoading = false
          this.err = '';
        },
        error: (err) => {
          // console.error("Error getting posts from backend: ", err);
          this.isLoading = true
          this.err = err.message;
        }
      }
    );
  }
  // Infinite scroll detection
  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const scrollPosition = window.pageYOffset + window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    console.log("NO more content ????????????????????? ", this.noMorePosts);

    if ((scrollPosition) >= documentHeight - 400 && !this.noMorePosts) {
      console.log("************************************************");
      this.getPosts();
    }
  }
  
  getComments(post: Post) {

    if (!this.commentsMap[post.id]) {
      this.commentsMap[post.id] = {
        comments: [],
        page: 0,
        noMore: false
      };
    }

    const info = this.commentsMap[post.id];

    if (info.noMore) return;  // stop if no more pages

    this.commentsService
      .getcomments(post.id, info.page, this.commentSize)
      .subscribe({
        next: (res: any) => {

          if (!res.content || res.content.length === 0) {
            info.noMore = true;
            return;
          }

          info.comments.push(...res.content);
          console.log("Comment map ======++>", info)
          info.page++;

          if (info.page >= res.totalPages) {
            info.noMore = true;
          }

          // apply pfp formatting:
          info.comments = info.comments.map(c => {
            if (c.comment_pfp) {
              let temp = c.comment_pfp.split("/");
              c.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1];
            }
            return c;
          });

          this.cd.detectChanges();
        }
      });
  }

  @ViewChild('commentsContainer') commentsContainer!: ElementRef;
  onCommentsScroll(post: Post, container: HTMLElement): void {
    const scrollPosition = container.scrollTop + container.clientHeight;
    const scrollHeight = container.scrollHeight;
    if (scrollPosition >= scrollHeight - 50) {
      this.getComments(post);
    }
  }

  toggleLike(post: Post) {
    this.postsService.toggleLike(post)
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
          return
        }
        newComment.comment_pfp = this.pfp;
        if (newComment.comment_pfp) {
          let temp = newComment.comment_pfp.split("/")
          newComment.comment_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
        }
        this.commentsMap[postId].comments.unshift(newComment);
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
  showComment(postId: number, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    console.log("this.shownPostId ==> ", this.shownPostId, "postId ==> ", postId);

    this.shownPostId = this.shownPostId === postId ? null : postId;

    console.log("AFTER SET =====> ", this.shownPostId);
    this.getComments(this.posts.find(p => p.id === postId)!);
  }

  // showComment(postId: number) {
  //   this.shownPostId = this.shownPostId === postId ? null : postId;
  //   console.log("============> this.shownPostId ==> ", this.shownPostId, "postd id ==> ", postId);
  //   this.cd.detectChanges()

  //   if (this.shownPostId == postId) {
  //     console.log("============> this.shownPostId ==> ", this.shownPostId == postId);
  //     // Load comments ONLY when showing the section
  //     console.log("FOUND !!!!!!!!!!!!!!!", this.posts.find(p => p.id === postId)!)
  //     this.cd.detectChanges()
  //   }
  // }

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
