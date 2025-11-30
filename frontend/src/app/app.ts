import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
// import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
// import { AuthService } from './services/authService/auth-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

@Injectable({
  providedIn: 'root'
})

export class App {
  protected readonly title = signal('01Blog');

}
