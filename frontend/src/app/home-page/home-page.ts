import { ChangeDetectorRef, Component, Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoutService } from '../services/logoutService/logout-service';
import { Router } from '@angular/router';
import { Posts, Post } from "../services/postsService/posts";
import { AuthService } from '../services/authService/auth-service';
import { isPlatformBrowser } from '@angular/common';
import { ProfileService } from '../services/profileService/profile-service';
import { NotifServices } from '../services/notifService/notif-services';
import { NgClass } from '@angular/common';
// import { getpost}
// import { Sidebar } from "../sidebar/sidebar";
// import { getPosts } from '../services/posts'


@Component({
  standalone: true,
  selector: 'app-home-page',
  imports: [RouterLink, NgClass],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css'
})


export class HomePage {
  err = ''
  username = "";
  NotifEx = false
  posts: Post[] = [];
  isAdmin: boolean = false;
  pfp = '';
  user = '';
  notifs: any[] = [];
  isLoading = false
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: object,
    public auth: AuthService,
    private profileService: ProfileService,
    private lougoutEvent: LogoutService,
    private router: Router,
    private notif: NotifServices,
    private cd: ChangeDetectorRef) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }
  ngOnInit(): void {
    this.user = this.auth.getUsername() || "";
    this.getNotifsByUser()

    this.profileService.getClientData(this.user).subscribe({
      next: () => {
        this.username = this.profileService.username;
        this.pfp = this.profileService.filepath;
        this.isLoading = false
      },
      error: (err: any) => {
        this.isLoading = true
        // console.error('Profile load failed:', err);
      }
    });
    this.isAdmin = this.auth.getRole()?.toLowerCase() == 'admin'
    this.cd.detectChanges()
    console.log("is Admin in home page ??? ", this.isAdmin)
  }
  clicked: boolean = false;
  MyProfile() {
    this.router.navigate([`/profile/${this.user}`])
    this.cd.detectChanges()
  }
  navigateToFeed() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/feed']);
    });
  }
  showNotifs() {
    // Toggle comment section for that post
    this.getNotifsByUser()
    this.clicked = !this.clicked;
  }
  // public logoutEvent() {
  logout() {
    this.lougoutEvent.logout().subscribe({

      next: (res: any) => {
        console.log("logout valid !!!!!!!!!!!", res.message);
        localStorage.removeItem('token');
        this.router.navigate([""]);
      },
      error: (err) => {
        console.error("something went Wrong ====> ", err)
      }
    }
    )
  }
  getNotifsByUser() {
    this.notif.getNotifByUser(this.user).subscribe(
      {
        next: (res: any) => {
          this.notifs = res
          if (this.notifs.length > 0) {
            this.NotifEx = true;
          } else {
            this.NotifEx = false;
          }
          console.log(`notifs for '${this.user}' are : `, res)
          this.cd.detectChanges()

        },
        error: (err) => {
          this.err = "Loading..."
          // console.log("Error getting notifs: ", err)
        }
      }
    )
    this.cd.detectChanges()
  }
  markAsRead(notifId: number) {
    this.notif.markAsRead(notifId).subscribe(
      {
        next: (res: any) => {
          console.log(`notifs deleted for '${this.user}' are : `, res)
          const notifDeleted = document.getElementById("notifDiv")
          notifDeleted?.remove()

          this.cd.detectChanges()
        },
        error: (err) => {
          this.err = "Loading..."
          // console.log("Error getting notifs: ", err)
        }
      }
    )
    this.cd.detectChanges()

  }
}
