import { Component, } from '@angular/core';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-about-page',
  imports: [FormsModule],
  templateUrl: './about-page.html',
  styleUrl: './about-page.css'
})
export class AboutPage {
  name = '';       // Bound to input
  // message = '';    // To display response

  // constructor(private greetingService: AboutServise) { }

  // send() {
  //   if (!this.name) {
  //     this.message = 'Please enter your name!';
  //     return;
  //   }

  //   // Call backend via service
  //   this.greetingService.send(this.name).subscribe(
  //     (response: any) => {
  //       this.message = response.message;  // Show greeting from backend
  //     },
  //     (error) => {
  //       this.message = 'Error contacting backend.';
  //       console.error(error);
  //     }
  //   );
  // }
}
