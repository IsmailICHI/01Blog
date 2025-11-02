import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FriendService, User, FriendRequest } from '../services/friendService/friend-service';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/authService/auth-service';
import { Users } from '../services/usersService/users';
import { HomePage } from '../home-page/home-page';




@Component({
  selector: 'app-friends',
  templateUrl: './friends.html',
  imports: [CommonModule, HomePage],
  styleUrls: ['./friends.css']
})
export class FriendsComponent implements OnInit {
  friends: User[] = [];
  requests: FriendRequest[] = [];
  // private readonly isBrowser: boolean;
  // pfp = ''

  constructor(private friendService: FriendService,
    @Inject(PLATFORM_ID) private platformId: object,
    private auth: AuthService,
    private usersService: Users
  ) { }
  username = ''; // replace with actual logged-in user ID
  allUsers: any[] = [];
  ngOnInit(): void {
    this.username = this.auth.getUsername() || ''
    console.log("current user is : ", this.username)
    this.usersService.getAllUsers().subscribe({
      next: (res: any[]) => {
        this.allUsers = res;
        this.allUsers.map((user) => {
          let temp = user.filepath.split("/")
          user.filepath = "app-uploads/pfp/" + temp[temp.length - 1]
          // this.pfp = user.filepath
        })
        console.log("users in fri : " , res)
      },
      error: (err) => {
        console.log("Error getting friends users :", err)
      }
    })
    // this.loadFriends();
    // this.loadRequests();
  }

  // loadFriends(): void {
  //   this.friendService.getFriends(this.username).subscribe({
  //     next: (res) => this.friends = res,
  //     error: (err) => console.error('Failed to load friends', err)
  //   });
  // }

  // loadRequests(): void {
  //   this.friendService.getPendingRequests(this.username).subscribe({
  //     next: (res) => this.requests = res,
  //     error: (err) => console.error('Failed to load requests', err)
  //   });
  // }

  // acceptRequest(requestId: string): void {
  //   this.friendService.respondToRequest(requestId, true).subscribe({
  //     next: () => {
  //       this.loadRequests();
  //       this.loadFriends();
  //     },
  //     error: (err) => console.error('Failed to accept request', err)
  //   });
  // }

  // declineRequest(requestId: string): void {
  //   this.friendService.respondToRequest(requestId, false).subscribe({
  //     next: () => this.loadRequests(),
  //     error: (err) => console.error('Failed to decline request', err)
  //   });
  // }

  sendRequest(receiverId: string): void {
    if (receiverId === this.username) {
      alert("You can't send a request to yourself!");
      return;
    }

    this.friendService.sendRequest(this.username, receiverId).subscribe({
      next: (msg) => {
        alert(msg);
        // this.loadRequests();
      },
      error: (err) => console.error('Failed to send request', err)
    });
  }
}
