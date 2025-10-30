import { OnInit } from '@angular/core';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Users, User } from '../services/usersService/users';
// import { Users } from "../services/usersService/users";
import { Router } from '@angular/router';
import { NgFor } from '@angular/common';
import { ProfileService } from '../services/profileService/profile-service'
import { HttpParams } from '@angular/common/http';
// import { Route } from '@angular/router';
// import { Router } from 'express';
@Component({
  selector: 'app-sidebar',
  imports: [NgFor],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})

export class Sidebar implements OnInit {
  users: User[] = [];

  constructor(private usersService: Users,
    private cd: ChangeDetectorRef,
    private ps: ProfileService,
    private router: Router,

  ) { }

  getAllUsers() {
    this.cd.detectChanges();
    this.usersService.getAllusers().subscribe(
      (res: any) => {
        if (!res) {
          console.log('No users found');
          return;
        }
        this.users = res
        this.users.map((user) => {
          let temp = user.filepath.split("/")
          user.filepath = "app-uploads/pfp/" + temp[temp.length - 1]
        })
        console.log('Users are:', this.users);
      },
      (err) => {
        console.error('Error getting users:', err);
      }
    );
  }
  getUserProfile(username: string) {
    this.router.navigate(['/profile'],
      { queryParams: { user: username } });
  }
  ngOnInit(): void {
    this.getAllUsers();
  }
}
