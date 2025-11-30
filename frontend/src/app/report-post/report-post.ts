import { ChangeDetectorRef, Component, NgModule, OnInit, signal } from '@angular/core';
import { PostDetailsComponent } from "../post-details/post-details"
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { Report } from '../services/reportService/report';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/authService/auth-service';
import { ProfileService } from '../services/profileService/profile-service';
import { MatIcon } from '@angular/material/icon';
@Component({
  // standalone: true,
  selector: 'app-report-post',
  imports: [PostDetailsComponent, FormsModule, CommonModule, MatIcon],
  templateUrl: './report-post.html',
  styleUrl: './report-post.css'
})
export class ReportComponent implements OnInit {
  selectedReason: string = '';
  extraReason: string = '';
  err = ''
  submitedReport = ''
  postId: Number = 0;
  userReported: string | undefined = '';
  isUserReport = signal(false)
  userNotFound = signal<boolean>(false);
  userQuery = signal<string>('');
  username = signal('');
  filepath = signal('');
  constructor(private reportService: Report,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private profileService: ProfileService,
    private activeRoute: ActivatedRoute,
    private location : Location
    // private auth : AuthService,
  ) {

  }
  goBack() {
    this.location.back();
  }
  ngOnInit(): void {
    const url = this.router.url;  // "/report/user/sam"

    if (url.startsWith('/report/user/')) {
      this.activeRoute.params.subscribe(params => {
        this.username.set(params['username']);
        this.userQuery.set(this.activeRoute.snapshot.paramMap.get('username') || '');
        // this.myProfile.set(this.user() === this.userQuery());
      })
      console.log('This is a user report page');
      this.isUserReport.set(true)
      this.userReported = url.split("/").pop();
      this.userQuery.set((this.userReported?.toString()) as (string))
      this.profileService.getClientData(this.userQuery()).subscribe({
        next: () => {
          this.username.set(this.profileService.username);
          this.filepath.set(this.profileService.filepath);
          if (this.userNotFound()) {
            this.userNotFound.set(false);
          }
        },
        error: (err: any) => {
          console.log(err);
          if (err.status == 404) {
            this.userNotFound.set(true);
          }
        }
      });
    } else {
      this.isUserReport.set(true)
    }
  }
  submitReport() {
    let finalReason =
      this.selectedReason === 'Something else' && this.extraReason.trim()
        ? this.extraReason.trim()
        : this.selectedReason;

    console.log('Selected reason:', this.selectedReason);
    console.log('Extra reason:', this.extraReason);
    console.log('Final reason to send:', finalReason);
    finalReason == '' ? this.err = "please give us a reason" : this.err = "";
    this.route.paramMap.forEach((key) => {
      this.postId = Number(key.get('id'))
      console.log("key == ", this.postId)
    })
    if (this.isUserReport()) {
      console.log("reason why ===> ", finalReason)
      this.reportService.reportUser(this.userReported, finalReason).subscribe(
        {
          next: (res: any) => {
            // alert("your report has been submitted successfully.")
            this.submitedReport = res.message;
            finalReason = ''
            this.selectedReason = ''
            this.err = ''
            this.cd.detectChanges()
          },
          error: (err) => {
            this.err = err.message
            finalReason = ''
            this.selectedReason = ''
            this.err = ''
            this.userNotFound.set(true)
          }
        }
      )
      finalReason = ''
      this.selectedReason = ''
      this.err = ''
      this.cd.detectChanges()
    } else {

      this.reportService.reportPost(this.postId, finalReason).subscribe(
        {
          next: (res: any) => {
            // alert("your report has been submitted successfully.")
            this.submitedReport = res.message;
            finalReason = ''
            this.selectedReason = ''
            this.err = ''
            this.cd.detectChanges()
          },
          error: (err) => {
            this.err = err.message
            finalReason = ''
            this.selectedReason = ''
            this.err = ''
          }
        }
      )
      finalReason = ''
      this.selectedReason = ''
      this.err = ''
      this.cd.detectChanges()
    }
  }


}
