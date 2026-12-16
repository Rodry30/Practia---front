import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SeguimientoService, PaginaSolicitudes, nombreEtapa } from './seguimiento.service';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
import { Observable } from 'rxjs';
type Resultado<T>=T extends Observable<infer R>?R:never;
type Detalle=Resultado<ReturnType<SeguimientoService['detalle']>>;
@Component({selector:'app-mis-solicitudes',imports:[ReferenciaTramiteComponent,RouterLink,DatePipe,SkeletonComponent],styleUrl:'../secretaria/secretaria.css',template:`
<div class="page-heading"><div><p class="eyebrow">MI TRÁMITE</p><h1>{{id()?'Seguimiento de solicitud':'Mis solicitudes'}}<span class="blue-text">.</span></h1><p>Consulta tus solicitudes, su avance y las observaciones comunicadas.</p></div><a class="button secondary" [routerLink]="id()?'/mis-solicitudes':'/solicitudes/nueva'">{{id()?'Volver a mis solicitudes':'Presentar solicitud'}}</a></div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}
@if(detalle();as d){
<section class="review-panel"><span class="badge">{{etapa()}}</span><h2>{{d.solicitud.numero}}</h2><app-referencia-tramite [expedienteId]="d.solicitud.id" [soloNombre]="true" /><p>{{d.solicitud.asunto}}</p><p>Presentada el {{d.solicitud.presentadoEn|date:'dd/MM/yyyy HH:mm'}}</p>
@if(d.academico.datos;as a){<p>Docente asignado: {{a.docenteNombre}}</p>@if(a.estado!=='DOCENTE_ASIGNADO'){<a class="button secondary" [routerLink]="['/chat',d.solicitud.id]">Conversar con mi docente</a>}}
@if(d.academico.error){<p role="status">No pudimos actualizar la etapa académica. Se muestra el estado administrativo; vuelve a actualizar.</p>}
<div class="actions"><a class="button secondary" [routerLink]="['/solicitudes',d.solicitud.id]">Ver cargo y documentos originales</a>@if(d.solicitud.estado==='CONSTANCIA_EMITIDA'){<a class="button" [routerLink]="['/constancias',d.solicitud.id]">Descargar constancia</a>}</div></section>
@if(d.solicitud.revision;as r){<section class="review-panel"><h2>Revisión de requisitos</h2><p>{{r.resultado==='CONFORME'?'Todos los requisitos fueron declarados conformes.':'Secretaría rechazó requisitos de la solicitud. Consulta los motivos.'}}</p>@for(item of r.items;track item.documentoId){<article class="inbox-row"><div><strong>{{item.tipo}} · {{item.conforme?'Conforme':'No conforme'}}</strong>@if(item.observacion){<p class="nota">{{item.observacion}}</p>}</div></article>}</section>}
<section class="review-panel"><h2>Observaciones del informe</h2>
@if(d.observaciones.error){<p role="status">No pudimos consultar las observaciones. Actualiza para comprobarlas.</p>}
@else if(d.observaciones.datos;as o){<p>Últimas observaciones comunicadas el {{o.comunicacion.comunicadaEn|date:'dd/MM/yyyy HH:mm'}}. Pueden corresponder a una versión anterior a la etapa actual.</p><h3>Docente</h3><p class="nota">{{o.formalizacion.observacionesDocente}}</p>@if(o.formalizacion.observacionComision){<h3>Comisión</h3><p class="nota">{{o.formalizacion.observacionComision}}</p>}@if(o.comunicacion.mensajeSecretaria){<h3>Secretaría</h3><p class="nota">{{o.comunicacion.mensajeSecretaria}}</p>}<a class="button secondary" [routerLink]="['/mis-observaciones',d.solicitud.id]">Ver PDF y gestión de corrección</a>}
@else{<p>Todavía no hay observaciones comunicadas por Secretaría para esta solicitud.</p>}</section>
<section class="review-panel"><h2>Historial del trámite</h2><p>Los registros administrativos y académicos se consultan por separado y se ordenan por fecha.</p>
@if(d.solicitud.historialLimitado||d.academico.datos?.historialLimitado){<p>Se muestran hasta los últimos 200 registros por contexto.</p>}
<ol>@for(h of historial();track h.clave){<li><strong>{{nombre(h.estado)}}</strong><p>{{h.fecha|date:'dd/MM/yyyy HH:mm'}} · {{h.contexto}}</p></li>}</ol></section>
}@else if(bandeja();as b){<section class="review-panel">@if(!b.solicitudes.length){<h2>No hay solicitudes en esta página</h2><p>Si aún no iniciaste el trámite, consulta los requisitos y presenta tu solicitud.</p>}
@for(s of b.solicitudes;track s.id){<article class="inbox-row"><div><span class="badge">{{nombre(s.estado)}}</span><h2>{{s.numero}}</h2><app-referencia-tramite [expedienteId]="s.id" [soloNombre]="true" /><p>{{s.asunto}}</p><small>{{s.presentadoEn|date:'dd/MM/yyyy HH:mm'}}</small></div><a class="button secondary" [routerLink]="['/mis-solicitudes',s.id]">Ver seguimiento</a></article>}
<p>La bandeja muestra el estado administrativo. Abre el seguimiento para ver la etapa académica y sus observaciones.</p>
<div class="pager"><button class="secondary" (click)="cargar(pagina()-1)" [disabled]="pagina()===0||cargando()">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="cargar(pagina()+1)" [disabled]="!b.hayMas||cargando()">Siguiente</button></div></section>}
<button class="secondary" (click)="cargar(pagina())" [disabled]="cargando()">Actualizar seguimiento</button>
`,styles:[`.nota{white-space:pre-wrap;overflow-wrap:anywhere}li{padding:8px 0}li p{margin-top:4px}`]})
export class MisSolicitudesComponent {
 private readonly api=inject(SeguimientoService);private readonly route=inject(ActivatedRoute);readonly nombre=nombreEtapa;
 readonly id=signal('');readonly pagina=signal(0);readonly cargando=signal(false);readonly error=signal('');readonly bandeja=signal<PaginaSolicitudes|null>(null);readonly detalle=signal<Detalle|null>(null);private peticion=0;
 readonly etapa=computed(()=>{const d=this.detalle();if(!d)return '';return nombreEtapa(['CONSTANCIA_EMITIDA','RECHAZADO'].includes(d.solicitud.estado)?d.solicitud.estado:d.academico.datos?.estado||d.solicitud.estado);});
 readonly historial=computed(()=>{const d=this.detalle();if(!d)return [];return [...d.solicitud.historial.map(h=>({...h,clave:'exp-'+h.id,contexto:'Expediente'})),...(d.academico.datos?.historial||[]).map(h=>({...h,clave:'inf-'+h.id,contexto:'Informe'}))].sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.clave.localeCompare(b.clave));});
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.id.set(p.get('id')||'');this.cargar(0);});}
 cargar(p:number){const numero=++this.peticion;this.cargando.set(true);this.error.set('');this.detalle.set(null);this.bandeja.set(null);
  const fallo=(e:{error?:{mensaje?:string}})=>{if(numero!==this.peticion)return;this.cargando.set(false);this.error.set(e.error?.mensaje||'No pudimos consultar tu solicitud. Comprueba tu sesión y reintenta.');};
  if(this.id())this.api.detalle(this.id()).subscribe({next:d=>{if(numero!==this.peticion)return;this.detalle.set(d);this.cargando.set(false);},error:fallo});
  else this.api.listar(p).subscribe({next:b=>{if(numero!==this.peticion)return;this.bandeja.set(b);this.pagina.set(b.pagina);this.cargando.set(false);},error:fallo});
 }
}
