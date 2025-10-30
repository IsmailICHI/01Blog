import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './login/login';
import { HomePage } from './home-page/home-page';
import { Register } from './register/register';
import { Profile } from './profile/profile';
import { Feed } from './feed/feed';
import { authGuard } from './guards/auth-guard';
import { PostDetailsComponent } from './post-details/post-details';
import { CreatePost } from './create-post/create-post';
// import { AuthGuard } from './middleware/auth-guard';

export const routes: Routes = [
    { path: '', component: Login, },
    { path: 'home', component: HomePage, /* canActivate: [authGuard]  */ },
    { path: 'register', component: Register, },
    { path: 'profile', component: Profile, canActivate: [authGuard] },
    { path: 'feed', component: Feed, canActivate: [authGuard] },
    { path: 'post/:id', component: PostDetailsComponent, },
    { path: 'create', component: CreatePost, }
];

@NgModule({
    declarations: [],
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
