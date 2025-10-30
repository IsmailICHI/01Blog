import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { ChangeDetectorRef, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})


export class ProfileService {
  constructor(private http: HttpClient /* , private cd : ChangeDetectorRef */) { }
  public username: string = "";
  public filepath: string = "";
  private headers = new HttpHeaders;
  public getClientData(user: string | null): Observable<{ username: string; filepath: string }> {
    let token = localStorage.getItem("token");
    if (token) {
      this.headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
      });
    }
    const params = user ? new HttpParams().set('user', user) : new HttpParams().set('user', "Me");
    return this.http.get<{ username: string; filepath: string }>(
      `${environment.apiUrl}/profile`,
      {
        headers: this.headers,
        params
      }
    ).pipe(
      tap((response) => {
        this.username = response.username;
        const temp = response.filepath.split("/");
        this.filepath = "app-uploads/pfp/" + temp[temp.length - 1];
      })
    );
  }

}
