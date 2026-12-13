import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const estudianteGuard:CanActivateFn=()=>inject(AuthService).session()?.rol==='ESTUDIANTE'?true:inject(Router).createUrlTree(['/inicio']);
