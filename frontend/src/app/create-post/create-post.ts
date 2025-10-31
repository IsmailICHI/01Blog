import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Post, Posts } from '../services/postsService/posts';
// import { Router } from 'express';
import { ProfileService } from '../services/profileService/profile-service';
import { HomePage } from '../home-page/home-page';

@Component({
  standalone: true,
  selector: 'app-create-post',
  imports: [CommonModule, ReactiveFormsModule,HomePage],
  templateUrl: './create-post.html',
  styleUrl: './create-post.css'
})
export class CreatePost implements OnInit {
  postForm: FormGroup;
  err = '';
  errEmptyPost = '';
  file!: File;
  fileUrl!: string;
  fileType!: string;
  fileType2!: string;
  posts: Post[] = [];
  pfp = ''
  username = ''
  user: string | null = ''

  constructor(
    private fb: FormBuilder,
    private postsService: Posts,
    private profileService: ProfileService,

  ) {
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      file: [null]
    });

  }
  ngOnInit(): void {
    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
      },
      error: (err) => {
        console.error('Profile load failed:', err);
      }
    });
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
