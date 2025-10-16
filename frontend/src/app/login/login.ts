import { Component, ComponentFactoryResolver } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginData } from '../services/loginService/login-data';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
// import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { LogoutService } from '../services/logoutService/logout-service';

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
  constructor(private loginService: LoginData, private logoutService: LogoutService, private router: Router) { }

  login() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter your username and password!';
      return;
    }
    try {
      this.loginService.login(this.username, this.password).subscribe(
        (res: any) => {
          // if (res.state) {
          console.log("valid resp ===> ", res)
          // this.response = `Server says: ${res.state}`;
          localStorage.setItem('token', res.token);
          
          
          this.router.navigate(['/feed']);
          // } else {
          // this.errorMessage = "invalid crid!!!"
          // }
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
