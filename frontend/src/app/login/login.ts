import { Component, ComponentFactoryResolver } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginData } from '../services/loginService/login-data';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
// import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { AuthService } from "../services/authService/auth-service"
@Component({
  // standalone: true,
  selector: 'app-login',
  imports: [FormsModule, HttpClientModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  response = '';
  errorMessage = '';
  jwt = '';
  isAdmin: boolean = false;
  constructor(private loginService: LoginData, private router: Router, private auth: AuthService) { }
  async login() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter your username and password!';
      return;
    }
    try {
      this.loginService.login(this.username, this.password).subscribe(
        (res: any) => {
          console.log("valid resp ===> ", res)
          try {
            const token = localStorage.getItem('token')
            if (!token) {
              console.log("token is NOOOOT present !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
              localStorage.setItem('token', res.token);
            }
          } catch (error) {
            localStorage.setItem('token', res.token);
          }
          console.log("token is present !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
          this.router.navigate(['/feed']);
        },
        (err) => {
          console.error(err)
          this.errorMessage = "Invalid Login";
          // this.response = 'Login failed!';
        }
      );
    } catch (error) {
      console.error("Error in connecting to the server.")
    }

  }

}
