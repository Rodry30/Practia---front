import { inject } from '@angular/core';import { CanActivateFn, Router } from '@angular/router';import { AuthService } from '../auth/auth.service';
export const adminGuard:CanActivateFn=()=>inject(AuthService).session()?.rol==='ADMINISTRADOR'?true:inject(Router).createUrlTree(['/inicio']);
