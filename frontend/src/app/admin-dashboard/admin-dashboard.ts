import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { HomePage } from "../home-page/home-page";
import { NgForm } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { Users } from '../services/usersService/users';
import { Posts, Post } from '../services/postsService/posts';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/authService/auth-service';
import { MatIcon } from '@angular/material/icon';


export interface User {
  id: number,
  username: string,
  filepath: string
  status: string,
  email: string,
}

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [HomePage, CommonModule, MatIcon],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})


export class AdminDashboard implements OnInit {
  err = ''
  users: User[] = [];
  posts: Post[] = [];
  reports: any[] = [];
  percent: number = 0;
  mode = signal<'users' | 'reports' | 'dashboard'>('dashboard');
  constructor(private userService: Users,
    private http: HttpClient,
    private auth: AuthService,
    private cd: ChangeDetectorRef,
    private postService: Posts,
    private location: Location,
  ) { }
  ngOnInit(): void {
    this.dashboardData()
  }
  goBack() {
    this.location.back()
  }
  dashboardData() {
    //users
    this.userService.getAllUsersForAdmin().subscribe(
      (res: any) => {
        this.users = res
        this.users.map((user) => {
          // this.userBanned = user.status
          if (user.filepath && user.filepath != "") {
            user.filepath = user.filepath.split("/").pop() || ''
          }
        })
        this.cd.detectChanges()
        console.log("res for users : ", res)
        console.log("admin users : ", this.users)
      },
      (err) => {
        this.err = err.message
      }
    )
    //posts
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    this.http.get<Post[]>(`${environment.apiUrl}/posts/all`, { headers })
      .subscribe({
        next: (res: Post[]) => {

          this.posts = res;
          if (this.posts && Array.isArray(this.posts)) {
            this.posts.reverse()
          }
          console.log("res for posts : ", res)
          console.log("admin posts : ", this.posts)
          this.cd.detectChanges()
        },
        error: (error) => {
          // console.log("error getting the posts")
          this.err = error
        }
      })
    //reports
    this.http.get<any[]>(`${environment.apiUrl}/reports`, { headers })
      .subscribe({
        next: (res: any[]) => {
          this.reports = res;
          this.cd.detectChanges()
          console.log("res for reports : ", res)
          console.log("admin reports : ", this.reports)
        },
        error: (error) => {
          // console.log("error getting the posts")
          this.err = error
        }
      })
    if (this.posts && this.reports) {
      this.percent = Math.round((this.reports.length / this.posts.length) * 100);
    }
  }
  banUsers(id: number) {
    // user.status = 'banned';
    // alert(`${user.name} has been banned!`);
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    this.http.put(`${environment.apiUrl}/admin/ban/${id}`, {}, { headers })
      .subscribe({
        next: (response: any) => {
          alert('user banned succefully!');
          const banDiv = document.getElementById(id.toString())
          console.log("innerHtml in ban ===> ", banDiv)
          if (banDiv?.innerText.trim() == 'Ban' && banDiv.tagName == 'p') {
            banDiv.innerText = 'Unban'
            console.log("innerHtml in Unban Afetr chnging ===> ", banDiv)
          }
          this.cd.detectChanges();
        },
        error: (err) => {
          console.log(err)
        }
      })
    this.cd.detectChanges();

  }
  UnbanUsers(id: number) {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    this.http.put(`${environment.apiUrl}/admin/unban/${id}`, {}, { headers })
      .subscribe({
        next: (response: any) => {
          alert('user unbanned succefully!');
          const banDiv = document.getElementById(id.toString())
          console.log("innerHtml in Unban ===> ", banDiv)

          if (banDiv?.innerText.trim() == 'Unban') {
            banDiv.innerText = 'Ban'
            console.log("innerHtml in Unban Afetr chnging ===> ", banDiv)
          }
          this.cd.detectChanges();
          console.log("res for banning : ", response);
          // this.userBanned = response.status
          this.cd.detectChanges();
        },
        error: (err) => {
          console.log(err)
        }
      })
    this.cd.detectChanges();

  }
  // deleteUser(user: Users) {
  //   // this.users = this.users.filter(u => u.username !== user.id);
  //   // alert(`${user.username} has been deleted!`);
  // }
  UsersSection() {
    if (this.mode() == 'users') return;
    this.mode.set('users')
  }
  DashboardSection() {
    if (this.mode() == 'dashboard') return;

    this.mode.set('dashboard')

  }
  ReportsSection() {
    if (this.mode() == 'reports') return;
    this.mode.set('reports')
  }
  deletePostByReport(id: Number) {
    this.postService.deletePostByID(id).subscribe({

      next: (res) => {
        console.log("deleted succefully", res)
      },
      error: (err) => {
        this.err = err
      }
    }
    )
  }
}
