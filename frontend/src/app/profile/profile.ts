import { Component, HostListener, OnInit, signal } from '@angular/core';
import { HomePage } from '../home-page/home-page';
import { Post, Posts } from '../services/postsService/posts';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Comment, Comments } from '../services/postsService/comment-service';
import { ProfileService } from '../services/profileService/profile-service';
import { AuthService } from '../services/authService/auth-service';
import { MatIcon, MatIconModule } from '@angular/material/icon';
// import { FriendService } from '../services/friendService/friend-service';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [HomePage, CommonModule, ReactiveFormsModule, MatIconModule],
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
    private auth: AuthService,
    private location: Location,
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
    this.commentForm = this.fb.group({
      content: ['', Validators.required],
    });
  }
  goBack() {
    this.location.back();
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
            console.log("XXXXXXXXXXXXXX============>", this.filepath())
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
          console.log("profile picture ==> ", post.post_pfp);
          if (post.post_pfp && post.post_pfp != '') {
            const temp = post.post_pfp.split("/");
            post.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1];

            post.postFilePath = String(post.postFile).split("/").pop() || '';
            console.log("what's this ==> ", post.postFilePath);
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
    this.canEdit.set(true);
    this.canReport.set(false);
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
    this.canEdit.set(false)
    this.canDelete.set(false)

    this.postsService.getLikedPosts(this.likedPage(), this.likedSize()).subscribe({
      next: (res: any) => {
        const currentPosts = this.posts();
        this.posts.set([...currentPosts, ...res.content]);
        // this.posts.set([...currentPosts, ...res.content].reverse());
        // this.posts().reverse()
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
    if (this.commentForm.invalid || this.commentForm.value.content.trim() == "") {
      this.errEmptyCom.set("Required, please insert somthing.");
      return;
    }

    const comment: Comment = this.commentForm.value;
    console.log("the comment is =)====> ", comment)
    comment.postId = postId;

    this.commentsService.createComment(comment).subscribe(
      (newComment: Comment) => {
        if (!newComment) {
          this.errEmptyCom.set('Failed to create comment!');
          return;
        }
        console.log("the new comment is =)====> ", newComment)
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