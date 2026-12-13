import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const secretariaGuard:CanActivateFn=()=>inject(AuthService).session()?.rol==='SECRETARIA'?true:inject(Router).createUrlTree(['/inicio']);
