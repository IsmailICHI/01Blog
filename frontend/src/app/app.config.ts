import { HttpHandler, provideHttpClient, withInterceptors } from '@angular/common/http';
import { JwtInterceptor } from './interceptor/validitor-interceptor';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { routes } from './app.routes';
import { provideRouter, Router } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    
    provideHttpClient(
      withInterceptors([
        (req, next) => new JwtInterceptor(inject(Router)).intercept(req, next)
      ])
    )
  ]
};



// import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
// import { provideRouter } from '@angular/router';

// import { routes } from './app.routes';
// import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
// import { HTTP_INTERCEPTORS, provideHttpClient, withFetch } from '@angular/common/http';
// import { JwtInterceptor } from './interceptor/validitor-interceptor';

// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideBrowserGlobalErrorListeners(),
//     provideZonelessChangeDetection(), // Instead of zone.js
//     provideRouter(routes), provideClientHydration(withEventReplay()),
//     provideHttpClient(),
//     {
//       provide: HTTP_INTERCEPTORS,
//       useClass: JwtInterceptor,
//       multi: true
//     },
//     // withFetch
//   ]
// };
