import { ChangeDetectorRef, Component, Injectable } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoutService } from '../services/logoutService/logout-service';
import { Router } from '@angular/router';
import { Posts, Post } from "../services/postsService/posts";
import { AuthService } from '../services/authService/auth-service';

// import { getpost}
// import { Sidebar } from "../sidebar/sidebar";
// import { getPosts } from '../services/posts'


@Component({
  standalone: true,
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css'
})
export class HomePage {
  err = ''
  posts: Post[] = [];
  isAdmin: boolean = false;
  constructor(public auth: AuthService, private postsService: Posts, private lougoutEvent: LogoutService, private router: Router, private cd: ChangeDetectorRef) {
  }
  ngOnInit(): void {
    this.cd.detectChanges()
    this.isAdmin = this.auth.isAdmin()
    console.log("is Admin ? ", this.isAdmin)
    this.getPosts();
  }
  // public logoutEvent() {
  logout() {
    this.lougoutEvent.logout().subscribe(
      (res: any) => {
        console.log("logout valid !!!!!!!!!!!", res.message);
        localStorage.removeItem('token');
        // localStorage.removeItem('Admin');
        this.router.navigate([""]);
      },
      (err) => {
        console.error("something went Wrong ====> ", err)
      }
    )
  }
  getPosts() {

    // console.log("is that guy an admin ?", this.isAdmin)
    this.postsService.getPosts().subscribe(
      (res: Post[]) => {
        this.err = '';
        if (res.length == 0) {
          this.err = "No posts availabe!"
        } else {
          // console.log("posts ===> ", res)
          this.posts = res;
          // this.Totalposts = this.posts.length;
        }
      },
      (err) => {
        this.err = err.message;
        console.error("error getting posts from backend: ", err);
      }
    )
  }

}
