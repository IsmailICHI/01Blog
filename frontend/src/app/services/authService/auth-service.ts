import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { jwtDecode } from 'jwt-decode';
import { ProfileService } from '../profileService/profile-service';
import { error } from 'console';

interface JwtPayload {
  sub: string;
  role: string;
  exp: number;
}
interface isAdminResponse {
  username: string;
  role: string;
  isAdmin: number;
}
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly isBrowser: boolean;
  private err1 = ''
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object,
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  getToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      // console.log("Token in service ==> ", localStorage.getItem(this.tokenKey));

      return localStorage.getItem(this.tokenKey);
    } catch {
      return null;
    }
  }

  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      console.log(decoded);
      this.isAdmin().subscribe({
        next: (res: isAdminResponse) => {
          console.log("res from the fucking backend for is admin ==> ", res.role);
          decoded.role = res.role
          // return res.role
        },
        error: (err) => {
          // console.log("Error : ", err)
          this.err1 = err
        }
      })
      return decoded.role;

    } catch {
      return null;
    }
  }

  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      return decoded.sub;
    } catch {
      return null;
    }
  }
  // isAdmin(): boolean {
  //   // console.log("DECODED TOKEN: ", jwtDecode(this.getToken()!));

  //   console.log("Role is : ", this.getRole())
  //   return this.isLoggedIn() && this.getRole() === 'admin';
  // }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded: JwtPayload = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch (error) {
      console.error('Invalid Token!')
      return false
    }
    // console.log("decoed ==> ", decoded)
  }
  // private headers = new HttpHeaders({
  //   'Authorization': `Bearer ${this.getToken()}`
  // });

  isAdmin(): Observable<any> {
    const token = this.getToken();
    if (!token) return of(false);

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get(`${environment.apiUrl}/isAdmin`, { responseType: 'json', headers });
  }
}



// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { ChangeDetectorRef, Inject, Injectable, OnInit, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { catchError, map, Observable, of } from 'rxjs';
// import { environment } from '../../../environments/environment';
// import { jwtDecode } from 'jwt-decode';

// interface JwtPayload {
//   sub: string;
//   role: string;
//   exp: number;
// }

// @Injectable({
//   providedIn: 'root'
// })

// export class AuthService {
//   private readonly tokenKey = 'token';
//   private readonly isBrowser: boolean;

//   private cachedRole: string | null = null;
//   private cachedToken: string | null = null;

//   constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object,) {
//     this.isBrowser = isPlatformBrowser(this.platformId);
//   }
//   ngOnInit(): void {
//     console.log("INIT storage ===========+>", this.getToken)
//     console.log("INIT storage ===========+>", this.getRole)
//     this.loadFromStorage()
//   }
//   // Called once on app startup
//   loadFromStorage() {
//     if (this.isBrowser) {
//       this.cachedToken = localStorage.getItem(this.tokenKey);
//     };


//     if (this.cachedToken) {
//       try {
//         const decoded: JwtPayload = jwtDecode(this.cachedToken);
//         console.log("Decoded role ========================================++>", decoded)
//         console.log("Decoded role ========================================++>", decoded.role)
//         this.cachedRole = decoded.role;
//       } catch {
//         this.cachedRole = null;
//       }
//     }
//   }

//   getToken(): string | null {
//     if (!this.isBrowser) return null;
//     return this.cachedToken ?? localStorage.getItem(this.tokenKey);
//   }

//   getRole(): string | null {
//     return this.cachedRole;
//   }

//   getUsername(): string | null {
//     const token = this.getToken();
//     if (!token) return null;
//     try {
//       const decoded: JwtPayload = jwtDecode(token);
//       return decoded.sub;
//     } catch {
//       return null;
//     }
//   }

//   isAdmin(): boolean {
//     return this.isLoggedIn() && this.getRole() === 'admin';
//   }

//   isLoggedIn(): boolean {
//     const token = this.getToken();
//     if (!token) return false;

//     try {
//       const decoded: JwtPayload = jwtDecode(token);
//       return decoded.exp * 1000 > Date.now();
//     } catch {
//       return false;
//     }
//   }

//   validateToken(): Observable<boolean> {
//     const token = this.getToken();
//     if (!token) return of(false);

//     const headers = new HttpHeaders({
//       'Authorization': `Bearer ${token}`
//     });

//     return this.http.get(`${environment.apiUrl}/validate`, { responseType: 'text', headers })
//       .pipe(
//         map(() => true),
//         catchError(() => of(false))
//       );
//   }
// }
