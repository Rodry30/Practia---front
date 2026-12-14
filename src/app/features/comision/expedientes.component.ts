import { RemitirCorregidoComponent } from '../subsanacion/remitir-corregido.component';
import { AsignarCalificadorComponent } from './asignar-calificador.component';
import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ComisionExpedientesService, BandejaComision } from './comision.service';
import { DetalleRevision, NOMBRES_REQUISITOS, nombreEstado } from '../secretaria/secretaria.service';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
@Component({selector:'app-expedientes-comision',imports:[RemitirCorregidoComponent,AsignarCalificadorComponent,DatePipe,DecimalPipe,RouterLink,IconComponent,SkeletonComponent],styleUrl:'../secretaria/secretaria.css',template:`
<div class="page-heading"><div><p class="eyebrow">COMISIÓN DE PRÁCTICAS</p><h1>{{id?'Expediente recibido':'Expedientes derivados'}}<span class="blue-text">.</span></h1><p class="muted">Consulta los expedientes remitidos por Secretaría de tu Escuela.</p></div>@if(id){<a class="button secondary" routerLink="/comision/expedientes">Volver a la bandeja</a>}@else{<button class="secondary" (click)="cargar(pagina())" [disabled]="cargando()">Actualizar</button>}</div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div><button class="secondary" (click)="cargar(pagina())">Reintentar consulta</button>}
@if(cargando()){<app-skeleton />}@else if(detalle();as d){
<section class="review-panel"><span class="badge">{{nombreEstado(d.solicitud.estado)}}</span><h2>{{d.solicitud.numero}}</h2><p>{{d.solicitud.asunto}}</p><small>Recibido por el sistema {{d.solicitud.presentadoEn|date:'dd/MM/yyyy HH:mm'}} · Estudiante {{d.estudianteId}}</small>@if(d.derivacion;as derivacion){<h3>Derivación de Secretaría</h3><p>{{derivacion.creadoEn|date:'dd/MM/yyyy HH:mm'}} · {{derivacion.destino}}</p>@if(derivacion.observacion){<p>{{derivacion.observacion}}</p>}}</section>
<section class="review-panel"><h2>Revisión administrativa</h2><p>Secretaría registró los requisitos como conformes el {{d.revision?.creadoEn|date:'dd/MM/yyyy HH:mm'}}.</p><p class="muted">Esta conformidad corresponde a los requisitos documentales. La revisión académica del informe se realiza en una etapa posterior.</p></section>
<app-remitir-corregido [expedienteId]="d.solicitud.id" [alDocente]="true" (remitido)="cargar(0)" /><app-asignar-calificador [expedienteId]="d.solicitud.id" [versionExpediente]="d.version" />
<section class="review-panel"><h2>Documentos originales</h2>@for(doc of d.solicitud.documentos;track doc.id){<article class="inbox-row"><div><span class="badge">{{doc.tipo}}</span><h3>{{nombreTipo(doc.tipo)}}</h3><small>{{doc.nombre}} · {{doc.tamanio/1024|number:'1.0-1'}} KB</small>@if(observacion(doc.id)){<p>Observación de Secretaría: {{observacion(doc.id)}}</p>}</div><button class="secondary" (click)="descargar(doc.id,doc.nombre)" [disabled]="descargando()!==null"><app-icon name="arrow" />{{descargando()===doc.id?'Descargando…':'Descargar'}}</button></article>}</section>
}@else if(bandeja();as b){<section class="review-panel">@if(!b.expedientes.length){<div class="empty"><app-icon name="folder" /><h2>No hay expedientes derivados</h2><p class="muted">Los expedientes conformes que remita Secretaría aparecerán aquí.</p></div>}@for(e of b.expedientes;track e.id){<article class="inbox-row"><div><span class="badge">{{nombreEstado(e.estado)}}</span><h2><a [routerLink]="['/comision/expedientes',e.id]">{{e.numero}}</a></h2><p>{{e.asunto}}</p><small>Derivado {{e.derivadoEn|date:'dd/MM/yyyy HH:mm'}}</small></div><a class="button secondary" [routerLink]="['/comision/expedientes',e.id]">Ver expediente<app-icon name="arrow" /></a></article>}<div class="pager"><button class="secondary" (click)="cargar(pagina()-1)" [disabled]="pagina()===0">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="cargar(pagina()+1)" [disabled]="!b.hayMas">Siguiente</button></div></section>}`})
export class ExpedientesComisionComponent {
 private readonly api=inject(ComisionExpedientesService);private readonly route=inject(ActivatedRoute);id='';readonly nombreEstado=nombreEstado;
 readonly cargando=signal(false);readonly error=signal('');readonly detalle=signal<DetalleRevision|null>(null);readonly bandeja=signal<BandejaComision|null>(null);readonly pagina=signal(0);readonly descargando=signal<string|null>(null);
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.id=p.get('id')||'';this.cargar(0);});}
 nombreTipo(tipo:string){return NOMBRES_REQUISITOS[tipo]||tipo;}
 observacion(id:string){return this.detalle()?.revision?.items.find(i=>i.documentoId===id)?.observacion||'';}
 cargar(pagina:number){this.cargando.set(true);this.error.set('');this.detalle.set(null);this.bandeja.set(null);if(this.id){this.api.detalle(this.id).subscribe({next:d=>{this.detalle.set(d);this.cargando.set(false);},error:e=>this.fallo(e)});}else{this.api.listar(pagina).subscribe({next:b=>{this.bandeja.set(b);this.pagina.set(b.pagina);this.cargando.set(false);},error:e=>this.fallo(e)});}}
 private fallo(e:HttpErrorResponse){this.cargando.set(false);this.error.set(e.error?.mensaje||'No pudimos consultar los expedientes. Comprueba tu sesión y reintenta.');}
 descargar(id:string,nombre:string){this.descargando.set(id);this.error.set('');this.api.descargar(this.id,id).subscribe({next:blob=>{const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=nombre;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.descargando.set(null);},error:()=>{this.descargando.set(null);this.error.set('No pudimos descargar el archivo. Vuelve a intentarlo.');}});}
}
