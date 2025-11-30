import { OnInit, signal } from '@angular/core';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Users, User } from '../services/usersService/users';
// import { Users } from "../services/usersService/users";
import { Router } from '@angular/router';
import { NgFor } from '@angular/common';
import { ProfileService } from '../services/profileService/profile-service'
import { HttpParams } from '@angular/common/http';
import { FriendService } from '../services/friendService/friend-service';
import { AuthService } from '../services/authService/auth-service';
// import { Route } from '@angular/router';
// import { Router } from 'express';
@Component({
  selector: 'app-sidebar',
  imports: [NgFor],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})

export class Sidebar implements OnInit {
  users = signal<any>([]);
  isLoading = false;
  constructor(
    private usersService: Users,
    private frdService: FriendService,
    private cd: ChangeDetectorRef,
    private ps: ProfileService,
    private router: Router,
    private auth: AuthService
  ) { }
  ngOnInit(): void {
    this.getFriends();
    this.cd.detectChanges();
  }
  getFriends() {
    this.frdService.getFollowers(this.auth.getUsername() || '').subscribe({
      next: (res: any) => {
        if (!res) {
          console.log('No users found');
          return;
        }
        this.isLoading = false
        console.log(res)
        this.users.set(res)
        this.users().map((user: any) => {
          let temp = user.sender.file.split("/")
          user.sender.file = "app-uploads/pfp/" + temp[temp.length - 1]
        })
        console.log('Users are:', this.users);
      },
      error: (err) => {
        this.isLoading = true
        // console.error('Error getting users:', err);
      }
    }
    );
    this.cd.detectChanges();
  }
  getUserProfile(username: string) {
    this.router.navigate(['/profile/' + username],
    )
  }

}
