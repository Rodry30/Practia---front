import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const authGuard:CanActivateFn=(_route,state)=>{
 if(inject(AuthService).token()){if(inject(AuthService).session()?.cambiarPassword&&state.url!=='/cambiar-clave')return inject(Router).createUrlTree(['/cambiar-clave']);return true;}
 const router=inject(Router);
 // Solo conservar destinos internos de solicitud y revisión; nunca redirigir a destinos externos.
 return /^\/(?:notificaciones|revision-ia|admin\/(?:usuarios|operar)|cambiar-clave|chat(?:\/[0-9a-f-]{36})?|mis-solicitudes(?:\/[0-9a-f-]{36})?|constancias(?:\/[0-9a-f-]{36})?|secretaria\/constancias(?:\/[0-9a-f-]{36})?|(?:secretaria|comision)\/validaciones(?:\/[0-9a-f-]{36})?|(?:secretaria|comision)\/subsanaciones|mis-observaciones(?:\/[0-9a-f-]{36})?|secretaria\/observaciones(?:\/[0-9a-f-]{36})?|docente\/informes(?:\/[0-9a-f-]{36})?|solicitudes\/(?:nueva|[0-9a-f-]{36})|(?:secretaria|comision)\/expedientes(?:\/[0-9a-f-]{36})?)$/.test(state.url) ? router.createUrlTree(['/login'],{queryParams:{returnUrl:state.url}}) : router.createUrlTree(['/login']);
};
