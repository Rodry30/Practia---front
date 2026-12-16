import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { Component, DestroyRef, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { ChatService, Conversacion, Mensaje, PaginaChat } from './chat.service';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
@Component({selector:'app-chat',imports:[ReferenciaTramiteComponent,RouterLink,FormsModule,DatePipe,SkeletonComponent],styleUrl:'./chat.component.css',template:`
<div class="page-heading"><div><p class="eyebrow">ACOMPAÑAMIENTO DEL INFORME</p><h1>Conversaciones<span class="blue-text">.</span></h1><p>Coordina con {{docente?'el estudiante titular':'tu docente asignado'}} sobre el informe de prácticas.</p></div>@if(id()){<a class="button secondary" routerLink="/chat">Ver conversaciones</a>}</div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}
@if(conversacion();as c){<section class="chat-panel"><header><app-referencia-tramite [expedienteId]="c.expedienteId" [destacada]="true" /><p class="muted">Archivo: {{c.nombreInforme}}</p><p>Docente: {{c.docenteNombre}}</p><p class="muted">Las observaciones formales y los PDF se gestionan en Revisión. Los mensajes de este chat sirven para coordinar.</p>@if(!docente){<a [routerLink]="['/mis-solicitudes',c.expedienteId]">Ver seguimiento del trámite</a>}</header>
<div class="chat-toolbar"><button class="secondary" (click)="anteriores()" [disabled]="!hayAnteriores()||cargandoAnteriores()">{{cargandoAnteriores()?'Cargando…':'Cargar mensajes anteriores'}}</button><button class="secondary" (click)="actualizar()" [disabled]="actualizando()">Actualizar mensajes</button></div>
@if(aviso()){<p class="chat-status" role="status">{{aviso()}}</p>}
<div class="mensajes" #panel aria-label="Historial de mensajes" [attr.aria-busy]="actualizando()">
@if(!mensajes().length){<p class="empty">Todavía no hay mensajes. Escribe el primero para iniciar la conversación.</p>}
@for(m of mensajes();track m.id){<article class="mensaje" [class.propio]="m.propio"><strong>{{m.propio?'Tú':m.rolRemitente==='DOCENTE'?'Docente':'Estudiante'}}</strong><p>{{m.contenido}}</p><small>{{m.fecha|date:'dd/MM/yyyy HH:mm'}}</small></article>}
</div><form (ngSubmit)="enviar()"><label for="texto-chat">Mensaje</label><textarea id="texto-chat" name="contenido" [(ngModel)]="texto" maxlength="2000" rows="3" [disabled]="enviando()||incierto()" placeholder="Escribe tu mensaje…"></textarea><div class="chat-toolbar"><small>{{texto.length}} / 2000 caracteres</small><button type="submit" [disabled]="enviando()||!texto.trim()">{{enviando()?'Enviando…':incierto()?'Reintentar el mismo mensaje':'Enviar mensaje'}}</button></div>
@if(incierto()){<p role="status">No se confirmó el envío. Conservamos el texto y su identificador para reintentar sin duplicarlo. Mantén esta página abierta.</p>}</form></section>
}@else if(bandeja();as b){<section class="chat-panel">@if(!b.conversaciones.length){<h2>No hay conversaciones disponibles en esta página</h2><p>El chat se habilita cuando la Comisión envía el informe al docente asignado.</p>}
@for(c of b.conversaciones;track c.expedienteId){<article class="chat-row"><div><app-referencia-tramite [expedienteId]="c.expedienteId" [destacada]="true" /><p class="muted">Archivo: {{c.nombreInforme}}</p><p>Docente: {{c.docenteNombre}}</p></div><a class="button secondary" [routerLink]="['/chat',c.expedienteId]">Abrir conversación</a></article>}
<div class="chat-toolbar"><button class="secondary" (click)="listar(pagina()-1)" [disabled]="pagina()===0">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="listar(pagina()+1)" [disabled]="!b.hayMas">Siguiente</button></div></section>}
@if(!id()){<button class="secondary" (click)="listar(pagina())" [disabled]="cargando()">Actualizar conversaciones</button>}@else if(!conversacion()&&!cargando()){<button class="secondary" (click)="abrir()">Reintentar consulta</button>}
`})
export class ChatComponent {
 private readonly api=inject(ChatService);private readonly route=inject(ActivatedRoute);private readonly destroy=inject(DestroyRef);
 readonly docente=inject(AuthService).session()?.rol==='DOCENTE';readonly id=signal('');readonly bandeja=signal<PaginaChat|null>(null);readonly pagina=signal(0);readonly conversacion=signal<Conversacion|null>(null);readonly mensajes=signal<Mensaje[]>([]);
 readonly cargando=signal(false);readonly actualizando=signal(false);readonly cargandoAnteriores=signal(false);readonly hayAnteriores=signal(false);readonly enviando=signal(false);readonly incierto=signal(false);readonly error=signal('');readonly aviso=signal('');
 texto='';private clave=crypto.randomUUID();private epoca=0;
 @ViewChild('panel') panel?:ElementRef<HTMLElement>;
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.epoca++;this.id.set(p.get('id')||'');this.texto='';this.clave=crypto.randomUUID();this.incierto.set(false);this.enviando.set(false);this.actualizando.set(false);this.cargandoAnteriores.set(false);this.conversacion.set(null);this.mensajes.set([]);this.id()?this.abrir():this.listar(0);});interval(8000).pipe(takeUntilDestroyed()).subscribe(()=>{if(!document.hidden&&this.conversacion()&&!this.cargando())this.actualizar();});}
 listar(p:number){const epoca=this.epoca;this.cargando.set(true);this.error.set('');this.bandeja.set(null);this.api.listar(p).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:b=>{if(epoca!==this.epoca)return;this.bandeja.set(b);this.pagina.set(b.pagina);this.cargando.set(false);},error:e=>{if(epoca!==this.epoca)return;this.cargando.set(false);this.error.set(this.mensajeError(e));}});}
 abrir(){const epoca=this.epoca;this.cargando.set(true);this.error.set('');this.aviso.set('');this.api.consultar(this.id()).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(epoca!==this.epoca)return;this.conversacion.set(r.conversacion);this.mensajes.set(r.mensajes);this.hayAnteriores.set(r.hayMas);this.cargando.set(false);this.bajar();},error:e=>{if(epoca!==this.epoca)return;this.cargando.set(false);this.error.set(this.mensajeError(e));}});}
 private mezclar(nuevos:Mensaje[]){const unicos=new Map(this.mensajes().map(m=>[m.id,m]));nuevos.forEach(m=>unicos.set(m.id,m));this.mensajes.set([...unicos.values()].sort((a,b)=>a.secuencia-b.secuencia));}
 actualizar(){if(this.actualizando()||!this.conversacion())return;const epoca=this.epoca;const panel=this.panel?.nativeElement;const alFinal=!panel||panel.scrollHeight-panel.scrollTop-panel.clientHeight<100;this.actualizando.set(true);const despues=this.mensajes().at(-1)?.secuencia||0;
  this.api.consultar(this.id(),{despues}).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(epoca!==this.epoca)return;this.mezclar(r.mensajes);this.actualizando.set(false);this.aviso.set('');if(alFinal&&r.mensajes.length)this.bajar();if(r.hayMas)setTimeout(()=>{if(epoca===this.epoca&&!document.hidden)this.actualizar();},0);},error:e=>{if(epoca!==this.epoca)return;this.actualizando.set(false);this.aviso.set(this.mensajeError(e));}});}
 anteriores(){if(!this.hayAnteriores()||this.cargandoAnteriores()||!this.mensajes().length)return;const epoca=this.epoca;this.cargandoAnteriores.set(true);this.api.consultar(this.id(),{antes:this.mensajes()[0].secuencia}).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(epoca!==this.epoca)return;this.mezclar(r.mensajes);this.hayAnteriores.set(r.hayMas);this.cargandoAnteriores.set(false);},error:e=>{if(epoca!==this.epoca)return;this.cargandoAnteriores.set(false);this.aviso.set(this.mensajeError(e));}});}
 enviar(){if(this.enviando()||!this.texto.trim()||!this.conversacion())return;const epoca=this.epoca;this.enviando.set(true);this.error.set('');this.api.enviar(this.id(),this.clave,this.texto).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:()=>{if(epoca!==this.epoca)return;this.texto='';this.clave=crypto.randomUUID();this.enviando.set(false);this.incierto.set(false);this.actualizar();},error:(e:HttpErrorResponse)=>{if(epoca!==this.epoca)return;this.enviando.set(false);this.incierto.set(e.status===0||e.status>=500);this.error.set(this.mensajeError(e));}});}
 private bajar(){setTimeout(()=>{const p=this.panel?.nativeElement;if(p)p.scrollTop=p.scrollHeight;},0);}
 private mensajeError(e:HttpErrorResponse){return e.error?.mensaje||(e.status===401?'Tu sesión terminó. Vuelve a ingresar.':'No pudimos actualizar la conversación. Comprueba tu conexión y reintenta.');}
}
