import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class RegisterData {
  // private baseUrl = 'http://localhost:8080';
  constructor(private http: HttpClient) {
  }
  register(data: FormData) {
    // console.log("data", data.getAll("file"))
    return this.http.post(`${environment.apiUrl}/register`, data)
  }
}
