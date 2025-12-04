import {
  Component,
  OnInit,
  ChangeDetectorRef,
  HostListener,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

import { HomePage } from '../home-page/home-page';
import { Sidebar } from '../sidebar/sidebar';

import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Router, ActivatedRoute } from '@angular/router';

import { Post, Posts } from '../services/postsService/posts';
import { Comment, Comments } from '../services/postsService/comment-service';
import { ProfileService } from '../services/profileService/profile-service';
import { AuthService } from '../services/authService/auth-service';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [HomePage, Sidebar, CommonModule, ReactiveFormsModule],
  templateUrl: './feed.html',
  styleUrl: './feed.css',
})
export class Feed implements OnInit {
  posts = signal<any[]>([]);
  commentsMap: {
    [postId: number]: {
      comments: Comment[];
      page: number;
      noMore: boolean;
    };
  } = {};

  postForm: FormGroup;
  commentForm: FormGroup;

  post_id = 0;
  err = '';
  errEmptyPost = '';
  errEmptyCom = '';

  username = '';
  pfp = '';
  user: string | null = '';

  file!: File;
  fileUrl!: string;
  fileType!: string;
  fileType2!: string;

  isAdmin = false;
  canEdit = false;
  isLoading = false;

  fb = inject(FormBuilder);

  // pagination
  postPage = 1;
  commentPage = 0;
  postSize = 10;
  commentSize = 5;
  noMorePosts = false;
  noMoreComments = false;

  shownPostId: number | null = null;
  @ViewChild('commentsContainer') commentsContainer!: ElementRef;

  constructor(
    private auth: AuthService,
    private postsService: Posts,
    private commentsService: Comments,
    private profileService: ProfileService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private cd: ChangeDetectorRef,
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      file: [null],
    });

    this.commentForm = this.fb.group({
      content: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.isAdmin = this.auth.getRole()?.toLocaleLowerCase() === 'admin';
    console.log('is the user admin =============>', this.isAdmin);

    this.user = this.auth.getUsername();
    // reset pagination
    this.postPage = 0;
    this.noMorePosts = false;
    this.posts.set([]);
    this.err = '';

    this.getPosts();

    if (this.user) {
      this.profileService.getClientData(this.user).subscribe({
        next: () => {
          this.username = this.profileService.username;
          this.pfp = this.profileService.filepath;
          this.isLoading = false;
          this.cd.detectChanges();
        },
        error: () => {
          this.isLoading = true;
        },
      });
    }
  }

  // ---------------- ROUTES ----------------

  postData(id: number) {
    this.router.navigate([`/post/${id}`]);
  }

  reportPost(id: number) {
    this.router.navigate([`/report/post/${id}`]);
  }
  reportUser(username: string) {
    this.router.navigate([`/report/user/${username}`]);
  }
  deletePost(id: number) {
    if (this.isAdmin) {
      this.postsService.deletePostByID(id).subscribe({
        next: () => {
          this.posts.set(this.posts().filter((p) => p.id !== id));
          this.cd.detectChanges();
        },
        error: (err) => {
          this.err = err.message;
        },
      }
      );
    }
  }
  deleteComment(id: number, postId: number) {
    console.log("Triggered !!!!!!!!")
    this.commentsService.deleteComment(id).subscribe({
      next: (res) => {
        console.log("response of deleting the comment ==> ", res)
        this.commentsMap[postId].comments = (this.commentsMap[postId].comments.filter((c) => c.id !== id));
        const commentDiv = document.getElementById(`${id}`);
        commentDiv?.remove()
        this.cd.detectChanges();
      },
      error: (err) => {
        this.err = err.message;
      },
    }
    );
  }

  // ---------------- POSTS ----------------

  async getPosts() {
    this.isLoading = true;

    this.postsService.getFeedPosts(this.postPage, this.postSize).subscribe({
      next: (res: any) => {
        console.log('posts res ===========+++>', res);
        if (res) {
          this.err = ''
        }
        const pageContent: Post[] = Array.isArray(res?.content)
          ? res.content
          : [];

        if (pageContent.length === 0 && this.postPage === 0) {
          this.err = 'No Posts available.';
          this.posts.set([]);
          this.commentsMap = {};
          this.isLoading = false;
          this.cd.detectChanges();
          return;
        }

        // this.err = '';

        if (this.postPage === 0) {
          this.posts.set([...pageContent]);
        } else {
          this.posts.set([...this.posts(), ...pageContent]);
        }

        this.postPage++;
        if (this.postPage >= res.totalPages) {
          this.noMorePosts = true;
        }

        this.posts.set(this.posts().map((post) => {
          this.canEdit = this.user === post.creator;

          if (post.post_pfp || post.post_pfp != "") {
            const temp = post.post_pfp.split('/');
            post.post_pfp =
              'app-uploads/pfp/' + temp[temp.length - 1];
          }

          post.postFilePath =
            String(post.postFile).split('/').pop() || '';

          const fileStr = String(post.postFile);
          if (fileStr.includes('/images/')) {
            post.fileType = 'image';
          } else if (fileStr.includes('/videos/')) {
            post.fileType = 'video';
          } else {
            post.fileType = 'unknown';
          }

          return post;
        }));

        console.log('posts used in template => ', this.posts);
        this.isLoading = false;
        this.err = ''
        this.cd.detectChanges();
      },

      error: (err) => {
        this.isLoading = false;
        this.err = err.message;
        // console.log("ERRRRRRRRRRRRRRRRRO ==< ", this.err)
        this.cd.detectChanges();
      },
    });
  }

  toggleLike(post: Post): void {
    const originalLiked = post.liked;
    const originalLikes = post.likes;

    // Optimistic UI
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;

    if (post.liked) {
      // LIKE
      this.postsService.likePost(post.id).subscribe({
        next: () => { },
        error: () => {
          // revert on error
          post.liked = originalLiked;
          post.likes = originalLikes;
        }
      });
    } else {
      // UNLIKE
      this.postsService.unlikePost(post.id).subscribe({
        next: () => { },
        error: () => {
          // revert on error
          post.liked = originalLiked;
          post.likes = originalLikes;
        }
      });
    }
  }


  submitPost() {
    if (this.postForm.invalid) {
      this.errEmptyPost = 'All fields are required!';
      return;
    }

    const post: Post = this.postForm.value;

    this.postsService.createPosts(post, this.file).subscribe(
      {
        next: (newPost: Post) => {
          if (!newPost) {
            this.errEmptyPost = 'Failed to create post!';
            return;
          }

          if (newPost.post_pfp) {
            const temp = newPost.post_pfp.split('/');
            newPost.post_pfp =
              'app-uploads/pfp/' + temp[temp.length - 1];
          }

          newPost.postFilePath =
            String(newPost.postFile).split('/').pop() || '';

          if (String(newPost.postFile).includes('/images/')) {
            newPost.fileType = 'image';
          } else if (String(newPost.postFile).includes('/videos/')) {
            newPost.fileType = 'video';
          } else {
            newPost.fileType = 'unknown';
          }

          this.posts().unshift(newPost);
          this.postForm.reset();
          this.fileUrl = '';
          this.fileType2 = '';
          this.errEmptyPost = '';
        },
        error: (err) => {
          this.errEmptyPost =
            err.message || 'Something went wrong';
          console.error('Error creating post:', err);
        },
      }
    );
  }

  // ---------------- COMMENTS ----------------

  submitComment(postId: number) {
    if (this.commentForm.invalid) {
      this.errEmptyCom = 'Required!';
      return;
    }

    const comment: Comment = this.commentForm.value;
    console.log("the comment is =)====> ", comment)
    comment.postId = postId;

    this.commentsService.createComment(comment).subscribe({

      next: (newComment: Comment) => {
        if (!newComment) {
          this.errEmptyCom = 'Failed to create comment!';
          return;
        }
        console.log("new comment ==> ", newComment)

        if (!this.commentsMap[postId]) {
          this.commentsMap[postId] = {
            comments: [],
            page: 0,
            noMore: false,
          };
        }

        newComment.comment_pfp = this.pfp;

        if (newComment.comment_pfp && newComment.comment_pfp != '') {
          const temp = newComment.comment_pfp.split('/');
          newComment.comment_pfp =
            'app-uploads/pfp/' + temp[temp.length - 1];
        }

        this.commentsMap[postId].comments.unshift(newComment);
        this.commentForm.reset();
        this.errEmptyCom = '';
        this.cd.detectChanges();
      },
      error: (err) => {
        this.errEmptyCom =
          err.message || 'Something went wrong';
        console.error('Error creating comment:', err);
      },
    }
    );
  }

  getComments(post: Post) {
    if (!this.commentsMap[post.id]) {
      this.commentsMap[post.id] = {
        comments: [],
        page: 0,
        noMore: false,
      };
    }

    const info = this.commentsMap[post.id];
    if (info.noMore) return;

    this.commentsService
      .getcomments(post.id, info.page, this.commentSize)
      .subscribe({
        next: (res: any) => {
          if (!res.content || res.content.length === 0) {
            info.noMore = true;
            return;
          }

          info.comments.push(...res.content);
          info.page++;

          if (info.page >= res.totalPages) {
            info.noMore = true;
          }

          info.comments = info.comments.map((c) => {
            if (c.comment_pfp || c.comment_pfp != "") {
              const temp = c.comment_pfp.split('/');
              c.comment_pfp =
                'app-uploads/pfp/' + temp[temp.length - 1];
            }
            return c;
          });

          this.cd.detectChanges();
        },
        error: (err) => {
          console.error('Error loading comments:', err);
        },
      });
  }

  showComment(postId: number, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    this.shownPostId =
      this.shownPostId === postId ? null : postId;


    const post = this.posts().find((p) => p.id === postId);
    if (post && this.shownPostId === postId) {
      this.getComments(post);
    }
  }

  onCommentsScroll(post: Post, container: HTMLElement): void {
    const scrollPosition =
      container.scrollTop + container.clientHeight;
    const scrollHeight = container.scrollHeight;

    if (scrollPosition >= scrollHeight - 50) {
      this.getComments(post);
    }
  }

  // infinite scroll des posts
  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const scrollPosition =
      window.pageYOffset + window.innerHeight;
    const documentHeight =
      document.documentElement.scrollHeight;

    if (
      scrollPosition >= documentHeight - 400 &&
      !this.noMorePosts
    ) {
      this.getPosts();
    }
  }

  public dateFormatter(time: string | number | Date): string {
    const now = new Date();
    const then = new Date(time);
    const diffInMs = now.getTime() - then.getTime();
    const diffInMinutes = Math.floor(
      diffInMs / (1000 * 60),
    );
    const diffInHours = Math.floor(
      diffInMs / (1000 * 60 * 60),
    );
    const diffInDays = Math.floor(
      diffInMs / (1000 * 60 * 60 * 24),
    );

    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60)
      return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''
        } ago`;
    if (diffInHours < 24)
      return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''
        } ago`;
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''
      } ago`;
  }
}