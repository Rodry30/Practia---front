import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { RuntimeConfigService } from './core/config/runtime-config.service';
import { authInterceptor } from './core/interceptors/auth.interceptor';
export const appConfig:ApplicationConfig={providers:[provideZonelessChangeDetection(),provideRouter(routes),provideHttpClient(withInterceptors([authInterceptor])),provideAppInitializer(()=>inject(RuntimeConfigService).load())]};
