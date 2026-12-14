import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { RuntimeConfigService } from '../config/runtime-config.service';
export interface LoginResponse {accessToken:string;tokenType:string;expiresIn:number;nombre:string;rol:string;cambiarPassword?:boolean;administradorNombre?:string;}
@Injectable({providedIn:'root'})
export class AuthService {
  private readonly http=inject(HttpClient);
  private readonly config=inject(RuntimeConfigService);
  private readonly router=inject(Router);
  // El token vive en memoria. Recargar la página requiere iniciar sesión de nuevo.
  readonly session=signal<LoginResponse|null>(null);
  private expiresAt=0;
  private administrador:{session:LoginResponse;expiresAt:number}|null=null;
  readonly modoAdministrador=signal(false);
  private timer:ReturnType<typeof setTimeout>|undefined;
  login(email:string,password:string) {
    return this.http.post<LoginResponse>(`${this.config.apiBaseUrl}/api/auth/login`,{email,password}).pipe(tap(session=>{
      this.administrador=null;this.modoAdministrador.set(false);
      if(this.timer) clearTimeout(this.timer);
      this.session.set(session); this.expiresAt=Date.now()+session.expiresIn*1000;
      this.timer=setTimeout(()=>this.logout(),session.expiresIn*1000);
    }));
  }
  operar(id:string){return this.http.post<LoginResponse>(`${this.config.apiBaseUrl}/api/auth/admin/operadores/${encodeURIComponent(id)}`,{}).pipe(tap(session=>{const actual=this.session();if(!actual||actual.rol!=='ADMINISTRADOR')return;this.administrador={session:actual,expiresAt:this.expiresAt};if(this.timer)clearTimeout(this.timer);this.session.set(session);this.expiresAt=Date.now()+session.expiresIn*1000;this.modoAdministrador.set(true);this.timer=setTimeout(()=>this.volverAdministrador(),session.expiresIn*1000);void this.router.navigateByUrl('/inicio');}));}
  volverAdministrador(){const a=this.administrador;this.administrador=null;this.modoAdministrador.set(false);if(!a||Date.now()>=a.expiresAt){this.logout();return;}if(this.timer)clearTimeout(this.timer);this.session.set(a.session);this.expiresAt=a.expiresAt;this.timer=setTimeout(()=>this.logout(),Math.max(0,this.expiresAt-Date.now()));void this.router.navigateByUrl('/admin/operar');}
  token():string|null {return Date.now()<this.expiresAt ? this.session()?.accessToken??null : null;}
  logout(passwordChanged=false):void {this.administrador=null;this.modoAdministrador.set(false);if(this.timer) clearTimeout(this.timer);this.expiresAt=0;this.session.set(null);void this.router.navigate(['/login'],{queryParams:passwordChanged?{claveActualizada:1}:{}});}
}
