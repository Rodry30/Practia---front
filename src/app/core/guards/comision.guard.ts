import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const comisionGuard:CanActivateFn=()=>inject(AuthService).session()?.rol==='COMISION'?true:inject(Router).createUrlTree(['/inicio']);
