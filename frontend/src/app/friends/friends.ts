import { ChangeDetectorRef, Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FriendService, User, FriendRequest } from '../services/friendService/friend-service';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/authService/auth-service';
import { Users } from '../services/usersService/users';
import { HomePage } from '../home-page/home-page';
import { NotifServices } from '../services/notifService/notif-services';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-friends',
  templateUrl: './friends.html',
  imports: [CommonModule, HomePage, RouterLink],
  styleUrls: ['./friends.css']
})
export class FriendsComponent implements OnInit {
  friends: any[] = [];
  // yourFriends: FriendRequest[] = [];
  // private readonly isBrowser: boolean;
  // pfp = ''

  constructor(private friendService: FriendService,
    @Inject(PLATFORM_ID) private platformId: object,
    private auth: AuthService,
    private usersService: Users,
    private cd: ChangeDetectorRef,
    private notif: NotifServices
  ) { }
  username = ''; // replace with actual logged-in user ID
  allUsers: any[] = [];
  ngOnInit(): void {
    this.username = this.auth.getUsername() || ''
    this.loadRequests()
    console.log("current user is : ", this.username)
    this.usersService.getAllUsers().subscribe({
      next: (res: any[]) => {
        this.allUsers = res;
        this.allUsers.map((user) => {
          let temp = user.filepath.split("/")
          user.filepath = "app-uploads/pfp/" + temp[temp.length - 1]
          // this.pfp = user.filepath
        })
        this.loadRequests()
        this.cd.detectChanges()
        console.log("users in fri : ", res)
      },
      error: (err) => {
        console.log("Error getting friends users :", err)
      }
    })
    this.notif.getNotifByUser(this.username).subscribe(
      {
        next: (res: any) => {
          console.log(`notifs for '${this.username}' are : `, res)
        },
        error: (err) => {
          console.log("Error getting notifs: ", err)
        }
      }
    )
    this.cd.detectChanges()
    // this.loadFriends();
    // this.loadRequests();
  }
  // sendNotif(username: string, receiver: string) {
  //   this.notif.createNotif(username, receiver).subscribe(
  //     {
  //       next: (res: any) => {
  //         console.log("response from the notif : ", res)
  //       },
  //       error: (err) => {
  //         console.log("Error sending the notif : ", err)
  //       }
  //     }
  //   )
  // }
  // loadFriends(): void {
  //   this.friendService.getFriends(this.username).subscribe({
  //     next: (res) => this.friends = res,
  //     error: (err) => console.error('Failed to load friends', err)
  //   });
  // }

  loadRequests(): void {
    // this.route.navigate([``])
    this.friendService.getFollowers(this.username).subscribe({
      next: (res: any) => {
        this.friends = res
        this.friends.map((user) => {
          console.log("user file ===>", typeof user.sender.file)
          let temp = user.sender.file.split("/")
          user.sender.file = "app-uploads/pfp/" + temp[temp.length - 1]
          // this.pfp = user.filepath
        })
        console.log("friends are : ", this.friends)
        this.cd.detectChanges()
      },
      error: (err) => console.error('Failed to load requests', err)
    });
  }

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
        const userCard = document.getElementById("userSugg")
        userCard?.remove()
        // this.loadRequests()
        // this.sendNotif(this.username, receiverId)
        // const user = this.allUsers.find(u => u.username === receiverId);
        // if (user) user.status = "PENDING"; // instantly reflect change
        this.loadRequests();
        this.cd.detectChanges()
        alert(msg);
      },
      error: (err) => console.error('Failed to send request', err)
    });
  }
}
