import { ChangeDetectorRef, Component, NgModule } from '@angular/core';
import { PostDetailsComponent } from "../post-details/post-details"
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Report } from '../services/reportService/report';
import { ActivatedRoute } from '@angular/router';
@Component({
  // standalone: true,
  selector: 'app-report-post',
  imports: [PostDetailsComponent, FormsModule, CommonModule],
  templateUrl: './report-post.html',
  styleUrl: './report-post.css'
})
export class ReportPost {
  selectedReason: string = '';
  extraReason: string = '';
  err = ''
  submitedReport = ''
  postId: Number = 0;
  constructor(private reportService: Report,
    private route: ActivatedRoute,
    private cd: ChangeDetectorRef
  ) {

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
    this.reportService.reportPost(this.postId, finalReason).subscribe(
      {
        next: (res: any) => {
          alert("your report has been submitted successfully.")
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
