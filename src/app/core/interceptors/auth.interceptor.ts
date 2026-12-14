import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { RuntimeConfigService } from '../config/runtime-config.service';
export const authInterceptor:HttpInterceptorFn=(request,next)=>{
  const router=inject(Router),auth=inject(AuthService), config=inject(RuntimeConfigService);
  const belongsToApi=request.url.startsWith(config.apiBaseUrl+'/api/');
  const token=belongsToApi?auth.token():null;
  return next(token?request.clone({setHeaders:{Authorization:`Bearer ${token}`}}):request).pipe(catchError((error:unknown)=>{
    if(belongsToApi && token && error instanceof HttpErrorResponse && error.status===401) auth.logout();
    if(belongsToApi&&error instanceof HttpErrorResponse&&error.status===403&&error.error?.codigo==='CAMBIO_PASSWORD_REQUERIDO')void router.navigateByUrl('/cambiar-clave');
    return throwError(()=>error);
  }));
};
