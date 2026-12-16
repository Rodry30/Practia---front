import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SecretariaService, BandejaSecretaria, nombreEstado } from './secretaria.service';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
@Component({selector:'app-bandeja-secretaria',imports:[ReferenciaTramiteComponent,RouterLink,DatePipe,FormsModule,IconComponent,SkeletonComponent],styleUrl:'./secretaria.css',template:`
<div class="page-heading"><div><p class="eyebrow">SECRETARÍA DE ESCUELA</p><h1>Revisar expedientes<span class="blue-text">.</span></h1><p class="muted">Verifica los requisitos recibidos antes de continuar el trámite.</p></div><span class="badge">Revisión administrativa</span></div>
<section class="review-panel"><div class="toolbar"><div><label for="estado">Mostrar</label><select id="estado" [(ngModel)]="estado" (ngModelChange)="cargar(0)" [disabled]="cargando()"><option value="PRESENTADO">Pendientes de revisión</option><option value="REQUISITOS_CONFORMES">Requisitos conformes</option><option value="DERIVADO_COMISION">Derivados a la Comisión</option><option value="RECHAZADO">Rechazados</option><option value="">Todos</option></select></div><button class="secondary" (click)="cargar(pagina())" [disabled]="cargando()">Actualizar</button></div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}@else if(bandeja();as b){
 @if(!b.expedientes.length){<div class="empty"><app-icon name="folder" /><h2>Sin expedientes en esta vista</h2><p class="muted">Las solicitudes presentadas por estudiantes de tu Escuela aparecerán aquí.</p></div>}
 @for(e of b.expedientes;track e.id){<article class="inbox-row"><div><span class="badge">{{nombreEstado(e.estado)}}</span><h2><a [routerLink]="['/secretaria/expedientes',e.id]">{{e.numero}}</a></h2><p>{{e.asunto}}</p><app-referencia-tramite [expedienteId]="e.id" [soloNombre]="true" /><small>Recibido {{e.presentadoEn|date:'dd/MM/yyyy HH:mm'}}</small></div><a class="button secondary" [routerLink]="['/secretaria/expedientes',e.id]">{{e.estado==='PRESENTADO'?'Revisar requisitos':'Ver expediente'}}<app-icon name="arrow" /></a></article>}
 <div class="pager"><button class="secondary" (click)="cargar(pagina()-1)" [disabled]="pagina()===0">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="cargar(pagina()+1)" [disabled]="!b.hayMas">Siguiente</button></div>
}
</section>`})
export class BandejaSecretariaComponent {
 private readonly api=inject(SecretariaService);readonly cargando=signal(false);readonly error=signal('');readonly bandeja=signal<BandejaSecretaria|null>(null);readonly pagina=signal(0);estado='PRESENTADO';readonly nombreEstado=nombreEstado;
 constructor(){this.cargar(0);}
 cargar(pagina:number){if(this.cargando())return;this.cargando.set(true);this.error.set('');this.bandeja.set(null);this.api.listar(this.estado,pagina).subscribe({next:b=>{this.pagina.set(b.pagina);this.bandeja.set(b);this.cargando.set(false);},error:()=>{this.cargando.set(false);this.error.set('No pudimos consultar la bandeja. Comprueba tu sesión y vuelve a actualizar.');}});}
}
