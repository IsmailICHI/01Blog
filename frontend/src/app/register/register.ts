import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { RegisterData } from '../services/registerService/register-data';
import { Router } from '@angular/router';  // Import Router for navigation

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  err = '';
  username = '';
  email = '';
  password = '';
  response = '';
  file: File | null = null;
  registerForm: FormGroup;

  constructor(private registerService: RegisterData, private fb: FormBuilder, private router: Router) {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      file: [null]  // Initialize file control as null
    });
  }

  onFileChange(event: any): void {
    const file = event.target.files[0]; // Get the first file selected
    if (file) {
      this.file = file;
      this.registerForm.patchValue({
        file: file
      });
      this.registerForm.get('file')?.updateValueAndValidity();
    }
  }

  register() {
    if (this.registerForm.invalid) {
      this.err = '*';
      return;
    }

    const formData = new FormData();
    formData.append('username', this.registerForm.get('username')?.value);
    formData.append('email', this.registerForm.get('email')?.value);
    formData.append('password', this.registerForm.get('password')?.value);

    // Check if a file was selected and append to FormData
    if (this.file) {
      formData.append('file', this.file);
    } else {
      formData.append('file', "./user.png");
    }
    this.registerService.register(formData).subscribe(
      {
        next: (res: any) => {
          this.response = `Registration Successful: ${res}`;
          // console.log("res is ==> ", res);
          this.router.navigate(['/']); // Navigate to the feed page after successful registration
        },
        error: (err) => {
          this.response = 'Registration failed!';
          console.error("Error in registration process: ", err);
        }
      }
    );
  }
}
