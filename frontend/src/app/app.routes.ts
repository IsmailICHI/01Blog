import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MatIcon, MatIconModule } from '@angular/material/icon';

import { Login } from './login/login';
import { HomePage } from './home-page/home-page';
import { Register } from './register/register';
import { Profile } from './profile/profile';
import { Feed } from './feed/feed';
import { authGuard } from './guards/auth/auth-guard';
import { PostDetailsComponent } from './post-details/post-details';
import { CreatePost } from './create-post/create-post';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptor } from "./interceptor/validitor-interceptor";
import { ReportComponent } from './report-post/report-post';
import { FriendsComponent } from './friends/friends';
import { loginGuardGuard } from './guards/redirection/login-guard-guard';
import { NotFound } from './not-found/not-found';
// import { AuthGuard } from './middleware/auth-guard';

export const routes: Routes = [
    { path: '', component: Login, canActivate: [loginGuardGuard], pathMatch: 'full' },
    { path: 'register', component: Register, },
    { path: 'profile/:username', component: Profile, canActivate: [authGuard] },
    { path: 'feed', component: Feed, canActivate: [authGuard] },
    { path: 'post/:id', component: PostDetailsComponent, },
    { path: 'report/post/:id', component: ReportComponent, },
    { path: 'report/user/:username', component: ReportComponent, },
    { path: 'create', component: CreatePost, },
    { path: 'edit/:id', component: CreatePost, },
    { path: 'admin', component: AdminDashboard, },
    { path: 'friends', component: FriendsComponent, },
    { path: '**', component: NotFound, },
];

@NgModule({
    declarations: [],
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule],
    providers: [
        {
            provide: HTTP_INTERCEPTORS,
            useClass: JwtInterceptor,
            multi: true
        }
    ],
})
export class AppRoutingModule { }
