import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const docenteGuard:CanActivateFn=()=>inject(AuthService).session()?.rol==='DOCENTE'?true:inject(Router).createUrlTree(['/inicio']);
