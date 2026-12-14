import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const chatGuard:CanActivateFn=()=>['ESTUDIANTE','DOCENTE'].includes(inject(AuthService).session()?.rol||'')?true:inject(Router).createUrlTree(['/inicio']);
