import { DestroyRef, Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { RuntimeConfigService } from '../../core/config/runtime-config.service';
export interface Aviso {id:string;tipo:string;titulo:string;contenido:string;destino:string;creadoEn:string;leidoEn:string|null;}
export interface BandejaAvisos {avisos:Aviso[];noLeidas:number;pagina:number;hayMas:boolean;}
@Injectable({providedIn:'root'}) export class NotificacionesService {
 private readonly http=inject(HttpClient);private readonly config=inject(RuntimeConfigService);private readonly auth=inject(AuthService);private readonly destroy=inject(DestroyRef);
 readonly noLeidas=signal<number|null>(null);private consultando=false;private generacion=0;
 constructor(){
  effect(()=>{const session=this.auth.session();this.generacion++;this.consultando=false;this.noLeidas.set(null);if(session&&!session.cambiarPassword)this.actualizarContador();});
  interval(15000).pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>{if(!document.hidden)this.actualizarContador();});
 }
 private base(){return `${this.config.apiBaseUrl}/api/notificaciones`;}
 actualizarContador(){if(this.consultando||!this.auth.token()||this.auth.session()?.cambiarPassword)return;const generation=this.generacion;this.consultando=true;
  this.http.get<{noLeidas:number}>(`${this.base()}/no-leidas`).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(generation!==this.generacion)return;this.noLeidas.set(r.noLeidas);this.consultando=false;},error:()=>{if(generation!==this.generacion)return;this.noLeidas.set(null);this.consultando=false;}});
 }
 listar(pagina:number,soloNoLeidas:boolean){return this.http.get<BandejaAvisos>(this.base(),{params:{pagina,soloNoLeidas}});}
 leer(id:string){return this.http.put<void>(`${this.base()}/${encodeURIComponent(id)}/lectura`,{});}
 leerTodas(){return this.http.put<void>(`${this.base()}/lectura`,{});}
}
