import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, map } from 'rxjs';
import { MiConstancia, MisConstancias, MisConstanciasService } from './mis-constancias.service';
import { SkeletonComponent } from '../../shared/components/skeleton.component';

@Component({selector:'app-mis-constancias',imports:[ReferenciaTramiteComponent,RouterLink,DatePipe,DecimalPipe,SkeletonComponent],
 styleUrl:'../secretaria/secretaria.css',template:`
<div class="page-heading"><div><p class="eyebrow">MI TRÁMITE</p><h1>Mis constancias<span class="blue-text">.</span></h1><p>Consulta y descarga las constancias emitidas a tu nombre.</p></div>
@if(id()){<a class="button secondary" routerLink="/constancias">Ver mis constancias</a>}</div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}
@if(detalle();as c){<section class="review-panel"><span class="badge">Constancia emitida</span><h2>{{c.numero}}</h2><app-referencia-tramite [expedienteId]="c.expedienteId" />
<p>Emitida el {{c.emitidaEn|date:'dd/MM/yyyy HH:mm'}}</p><p>{{c.nombre}} · {{c.tamanio/1024|number:'1.0-1'}} KB</p>
<div class="actions"><button (click)="descargar(c)" [disabled]="descargando()">{{descargando()?'Descargando…':'Descargar constancia PDF'}}</button><a class="button secondary" [routerLink]="['/solicitudes',c.expedienteId]">Ver solicitud</a></div></section>}
@if(bandeja();as b){<section class="review-panel">
@if(!b.constancias.length){<h2>Todavía no tienes constancias emitidas</h2><p>Tu constancia aparecerá aquí cuando Secretaría complete la emisión.</p>}
@for(c of b.constancias;track c.id){<article class="inbox-row"><div><span class="badge">Constancia emitida</span><h2>{{c.numero}}</h2><app-referencia-tramite [expedienteId]="c.expedienteId" /><p>{{c.nombre}}</p><small>{{c.emitidaEn|date:'dd/MM/yyyy HH:mm'}}</small></div><a class="button secondary" [routerLink]="['/constancias',c.expedienteId]">Ver y descargar</a></article>}
<div class="pager"><button class="secondary" (click)="cargar(pagina()-1)" [disabled]="pagina()===0||cargando()">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="cargar(pagina()+1)" [disabled]="!b.hayMas||cargando()">Siguiente</button></div></section>}
<button class="secondary" (click)="cargar(id()?0:pagina())" [disabled]="cargando()">Actualizar</button>
`})
export class MisConstanciasComponent {
 private readonly api=inject(MisConstanciasService);private readonly route=inject(ActivatedRoute);
 readonly id=signal('');readonly pagina=signal(0);readonly cargando=signal(false);readonly descargando=signal(false);
 readonly bandeja=signal<MisConstancias|null>(null);readonly detalle=signal<MiConstancia|null>(null);readonly error=signal('');
 constructor(){this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.id.set(p.get('id')||'');this.cargar(0);});}
 private peticiones=0;
 cargar(p:number){const actual=++this.peticiones;this.cargando.set(true);this.error.set('');this.bandeja.set(null);this.detalle.set(null);
  const respuesta:Observable<{detalle:MiConstancia|null;bandeja:MisConstancias|null}>=this.id()?this.api.consultar(this.id()).pipe(map(c=>({detalle:c,bandeja:null as MisConstancias|null}))):this.api.listar(p).pipe(map(b=>({detalle:null as MiConstancia|null,bandeja:b})));
  respuesta.subscribe({next:r=>{if(actual!==this.peticiones)return;this.detalle.set(r.detalle);this.bandeja.set(r.bandeja);this.pagina.set(r.bandeja?.pagina||0);this.cargando.set(false);},error:e=>{if(actual!==this.peticiones)return;this.cargando.set(false);this.error.set(this.mensaje(e));}});
 }
 descargar(c:MiConstancia){if(this.descargando())return;this.descargando.set(true);this.error.set('');this.api.descargar(c.expedienteId).subscribe({next:b=>{const url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=c.nombre;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.descargando.set(false);},error:async e=>{if(e.error instanceof Blob){try{const contenido=JSON.parse(await e.error.text());this.error.set(contenido.mensaje||'No pudimos descargar tu constancia.');}catch{this.error.set(this.mensaje(e));}}else this.error.set(this.mensaje(e));this.descargando.set(false);}});}
 private mensaje(e:HttpErrorResponse){return e.error?.mensaje||(e.status===401?'Tu sesión terminó. Vuelve a ingresar.':e.status===404?'La constancia no está disponible para tu cuenta o todavía no fue emitida.':'No pudimos consultar tu constancia. Reintenta.');}
}
