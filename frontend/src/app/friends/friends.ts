import { ChangeDetectorRef, Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FriendService, User, FriendRequest } from '../services/friendService/friend-service';
import { CommonModule, Location } from '@angular/common';
import { AuthService } from '../services/authService/auth-service';
import { Users } from '../services/usersService/users';
import { HomePage } from '../home-page/home-page';
import { NotifServices } from '../services/notifService/notif-services';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
// import { Router } from 'express';


@Component({
  selector: 'app-friends',
  templateUrl: './friends.html',
  imports: [CommonModule, HomePage, MatIcon],
  styleUrls: ['./friends.css']
})
export class FriendsComponent implements OnInit {

  constructor(private friendService: FriendService,
    @Inject(PLATFORM_ID) private platformId: object,
    private auth: AuthService,
    private usersService: Users,
    private cd: ChangeDetectorRef,
    private route: Router,
    private location: Location

  ) { }
  username = ''; // replace with actual logged-in user ID
  allUsers: any[] = [];
  followers: any[] = []
  followings: any[] = []
  err = ''
  goBack() {
    this.location.back();
  }
  ngOnInit(): void {
    this.username = this.auth.getUsername() || ''
    this.loadRequests()
    console.log("current user is : ", this.username)
    this.loadAllUsers()
    this.cd.detectChanges()
  }
  loadAllUsers() {
    this.usersService.getAllUsers().subscribe({
      next: (res: any[]) => {
        this.allUsers = res;
        this.allUsers.map((user) => {
          if (user.filepath && user.filepath != '') {
            let temp = user.filepath.split("/")
            user.filepath = "app-uploads/pfp/" + temp[temp.length - 1]
          }

        })
        this.loadRequests()
        this.cd.detectChanges()
        console.log("users in fri : ", res)
      },
      error: (err) => {
        // console.log("Error getting friends users :", err)
        this.err == err
      }
    })
  }


  loadRequests(): void {
    // this.route.navigate([``])
    this.friendService.getFollowers(this.username).subscribe({
      next: (res: any) => {
        this.followers = res
        this.followers.map((user) => {
          console.log("user file ===>", typeof user.sender.file)
          let temp = user.sender.file.split("/")
          user.sender.file = "app-uploads/pfp/" + temp[temp.length - 1]
          // this.pfp = user.filepath
        })
        console.log("friends are : ", this.followers)
        this.cd.detectChanges()
      },
      error: (err) => console.error('Failed to load requests', err)
    });
    this.friendService.getFollowings(this.username).subscribe({
      next: (res: any) => {
        this.followings = res
        this.followings.map((user) => {
          console.log("user file ===>", typeof user.sender.file)
          let temp = user.sender.file.split("/")
          user.sender.file = "app-uploads/pfp/" + temp[temp.length - 1]
        })
        console.log("followings are : ", this.followings)
        this.cd.detectChanges()
      },
      error: (err) => console.error('Failed to load requests', err)
    });
  }
  veiwProfile(username: string) {
    this.route.navigate([`/profile/${username}`])
  }

  sendRequest(receiverId: string): void {
    if (receiverId === this.username) {
      alert("You can't send a request to yourself!");
      return;
    }

    this.friendService.sendRequest(this.username, receiverId).subscribe({
      next: (msg) => {
        const userCard = document.getElementById(receiverId)
        userCard?.remove()
        userCard?.parentElement?.remove()
        this.loadRequests();
        this.cd.detectChanges()
        alert(msg);
      },
      error: (err) => console.error('Failed to send request', err)
    });
  }
}
