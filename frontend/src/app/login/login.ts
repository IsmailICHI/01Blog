import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginData } from '../services/loginService/login-data';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from "../services/authService/auth-service";
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, HttpClientModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  username = '';
  password = '';
  errorMessage = '';
  jwt = '';
  isAdmin: boolean = false;

  constructor(
    private loginService: LoginData,
    private router: Router,
    private cd: ChangeDetectorRef,
    private auth: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  async login() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter your username and password!';
      return;
    }

    try {
      this.loginService.login(this.username, this.password).subscribe({

        next: (response: any) => {
          console.log("✅ Valid response from backend:", response);

          // ✅ Only access localStorage if we're in the browser
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('token', response.token);
          }

          console.log("🔐 Token saved successfully!");
          this.router.navigate(['/feed']);
        },
        error: (err) => {
          // console.error("❌ Login failed:", err);
          this.errorMessage = "Login Failed. Invalid Credentials";
          this.cd.detectChanges()
        }
      }
      );
    } catch (error) {
      // console.error("⚠️ Error while connecting to the server:", error);
      this.errorMessage = "Connection error. Try again later.";
    }
    this.cd.detectChanges()
  }

}
