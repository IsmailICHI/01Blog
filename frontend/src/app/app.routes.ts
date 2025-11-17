import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './login/login';
import { HomePage } from './home-page/home-page';
import { Register } from './register/register';
import { Profile } from './profile/profile';
import { Feed } from './feed/feed';
import { authGuard } from './guards/auth/auth-guard';
import { PostDetailsComponent } from './post-details/post-details';
import { CreatePost } from './create-post/create-post';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { adminGuardGuard } from './guards/admin/admin-guard-guard';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptor } from "./interceptor/validitor-interceptor";
import { ReportPost } from './report-post/report-post';
import { FriendsComponent } from './friends/friends';
import { loginGuardGuard } from './guards/redirection/login-guard-guard';
import { NotFound } from './not-found/not-found';
// import { AuthGuard } from './middleware/auth-guard';

export const routes: Routes = [
    { path: '', component: Login, canActivate: [loginGuardGuard] },
    { path: 'register', component: Register, },
    { path: 'profile/:username', component: Profile, canActivate: [authGuard] },
    { path: 'feed', component: Feed, canActivate: [authGuard] },
    { path: 'post/:id', component: PostDetailsComponent, },
    { path: 'report/:id', component: ReportPost, },
    { path: 'create', component: CreatePost, },
    { path: 'edit/:id', component: CreatePost, },
    { path: 'admin', component: AdminDashboard, canActivate: [adminGuardGuard] },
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
