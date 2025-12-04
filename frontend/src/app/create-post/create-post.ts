import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Post, Posts } from '../services/postsService/posts';
// import { Router } from 'express';
import { ProfileService } from '../services/profileService/profile-service';
import { HomePage } from '../home-page/home-page';
import { ActivatedRoute, Route } from '@angular/router';
import { PostDetailsService } from '../services/postsService/post-details-service';
import { AuthService } from '../services/authService/auth-service';
import { MatIcon } from '@angular/material/icon';
// import { Router } from 'express';

@Component({
  standalone: true,
  selector: 'app-create-post',
  imports: [CommonModule, ReactiveFormsModule, HomePage, MatIcon],
  templateUrl: './create-post.html',
  styleUrl: './create-post.css'
})
export class CreatePost implements OnInit {
  postForm: FormGroup;
  err = '';
  errEmptyPost = '';
  file!: File;
  fileUrl!: String;
  fileType!: string;
  fileType2!: string;
  posts: Post[] = [];
  pfp = ''
  username = ''
  user: string | null = ''
  isEditMode: boolean = false;
  EditTitle: string = '';
  EditContent: string = '';
  edit_postId = '';
  isLoading = false
  constructor(
    private fb: FormBuilder,
    private postsService: Posts,
    private profileService: ProfileService,
    private cd: ChangeDetectorRef,
    private route: ActivatedRoute,
    private postDetailsService: PostDetailsService,
    private authService: AuthService,
    private location: Location
  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      file: [null]
    });

  }
  goBack() {
    this.location.back()
  }
  ngOnInit(): void {
    const currentRoute = this.route.snapshot.routeConfig?.path;
    this.edit_postId = this.route.snapshot.paramMap.get('id') || '';
    console.log("curr route = ", currentRoute)
    if (currentRoute?.startsWith("edit")) {
      this.isEditMode = true;
    } else {
      this.isEditMode = false
    }
    this.user = this.authService.getUsername() || ''
    console.log("isEditMode ? == ", this.isEditMode);
    console.log("this user in create post is =====> ", this.user);

    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.isLoading = false
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
        this.cd.detectChanges()

      },
      error: (err: any) => {
        this.isLoading = true
        this.err = err.message
        // console.error('Profile load failed:', err);
      }
    });
    this.loadPost(Number(this.edit_postId))
    this.cd.detectChanges()
  }
  loadPost(id: number): void {
    console.log("edit the post id = ", id)
    if (!id || id == 0) return
    this.postDetailsService.getPostById(id).subscribe({
      next: (post: Post) => {
        // ✅ This is the key line that fills in the form
        this.postForm.patchValue({
          title: post.title,
          content: post.content
        });
        // console.log("title : ", this.postForm)
        // ✅ Show existing media preview
        if (post.postFilePath) {
          this.fileUrl = post.postFilePath.startsWith('http')
            ? post.postFilePath
            : 'http://localhost:8080/' + post.postFilePath;
          this.fileType = post.fileType.toString();
        }
      },
      error: (err) => console.error('Error loading post:', err)
    });
    this.cd.detectChanges()
  }

  submitPost() {
    const title = this.postForm.value.title?.trim();
    const content = this.postForm.value.content?.trim();

    if (!title || !content) {
      this.errEmptyPost = 'Title and content cannot be empty!';
      return;
    }
    if (this.postForm.invalid) {
      this.errEmptyPost = 'All fields are required!';
      return;
    }
    const post: Post = this.postForm.value;
    // console.log("---new post with file : ", post)
    if (this.isEditMode) {
      this.postsService.updatePost(Number(this.edit_postId), post, this.file).subscribe({

        next: (editPost: Post) => {
          if (!editPost) {
            this.errEmptyPost = 'Failed to create post!';
            return;
          }
          let temp = editPost.post_pfp.split("/")
          editPost.post_pfp = "app-uploads/pfp/" + temp[temp.length - 1]
          editPost.postFilePath = String(editPost.postFile).split("/").pop() || ''
          if (editPost.postFilePath.includes("/images/")) {
            editPost.fileType = 'image'
          } else if (editPost.postFilePath.includes("/videos/")) {
            editPost.fileType = 'video'
          } else {
            editPost.fileType = ''
          }
          this.posts.unshift(editPost);
          this.postForm.reset();
          this.fileUrl = ''
          // this.fileType = ''
          this.fileType2 = ''
          this.errEmptyPost = '';
        },
        error: (err) => {
          this.errEmptyPost = err.message || 'Something went wrong';
          console.error('Error updating post:', err);
        }
      }
      )
    } else {
      this.postsService.createPosts(post, this.file).subscribe({

        next: (newPost: Post) => {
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
        error: (err) => {
          this.errEmptyPost = err.message || 'Something went wrong';
          console.error('Error creating post:', err);
        }
      }
      );
    }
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
  isImage(url: string) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  }

  isVideo(url: string) {
    return /\.(mp4|webm|ogg|mov|avi)$/i.test(url);
  }
}
