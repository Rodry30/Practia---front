import { ReferenciaTramiteComponent } from '../../shared/components/referencia-tramite.component';
import { RouterLink } from '@angular/router';
import { estadoInforme } from './revisiones.service';
import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { EnviosService, EnvioInforme } from '../comision/envios.service';
import { SkeletonComponent } from '../../shared/components/skeleton.component';
@Component({selector:'app-informes-docente',imports:[ReferenciaTramiteComponent,RouterLink,DatePipe,DecimalPipe,SkeletonComponent],styleUrl:'../secretaria/secretaria.css',template:`
<div class="page-heading"><div><p class="eyebrow">DOCENTE CALIFICADOR</p><h1>Informes recibidos<span class="blue-text">.</span></h1><p class="muted">Versiones de informes que la Comisión de tu Escuela te ha remitido para revisar.</p></div><button class="secondary" (click)="cargar(pagina())" [disabled]="cargando()">Actualizar</button></div>
@if(error()){<div class="alert error-alert" role="alert">{{error()}}</div>}
@if(cargando()){<app-skeleton />}@else{
<section class="review-panel">@if(!informes().length){<h2>No tienes informes recibidos</h2><p>Los informes aparecerán cuando la Comisión te los envíe después de asignarte como calificador.</p>}
@for(i of informes();track i.id){<article class="inbox-row"><div><span class="badge">{{estado(i.estado)}} · Versión {{i.numeroVersion}}</span><app-referencia-tramite [expedienteId]="i.expedienteId" [destacada]="true" /><p>Archivo: {{i.nombre}}</p><p>Recibido {{i.enviadoEn|date:'dd/MM/yyyy HH:mm'}} · {{i.tamanio/1024|number:'1.0-1'}} KB</p></div><a class="button secondary" [routerLink]="['/docente/informes',i.informeId]">{{i.estado==='PENDIENTE_REVISION'?'Revisar informe':'Ver revisión'}}</a><button class="secondary" (click)="descargar(i)" [disabled]="descargando()!==null">{{descargando()===i.informeId?'Descargando…':'Descargar informe'}}</button></article>}
<div class="pager"><button class="secondary" (click)="cargar(pagina()-1)" [disabled]="pagina()===0">Anterior</button><span>Página {{pagina()+1}}</span><button class="secondary" (click)="cargar(pagina()+1)" [disabled]="!hayMas()">Siguiente</button></div></section>
<p class="muted">Selecciona un informe para registrar observaciones con su PDF firmado o dar conformidad a la versión recibida. Se conservará el informe del estudiante.</p>}
`}) export class InformesDocenteComponent {
 readonly estado=estadoInforme;private readonly api=inject(EnviosService);readonly informes=signal<EnvioInforme[]>([]);readonly cargando=signal(false);readonly error=signal('');readonly pagina=signal(0);readonly hayMas=signal(false);readonly descargando=signal<string|null>(null);
 constructor(){this.cargar(0);}
 cargar(p:number){this.cargando.set(true);this.error.set('');this.api.listar(p).subscribe({next:r=>{this.informes.set(r.informes);this.pagina.set(r.pagina);this.hayMas.set(r.hayMas);this.cargando.set(false);},error:e=>{this.cargando.set(false);this.error.set(e.error?.mensaje||'No pudimos consultar los informes. Comprueba tu sesión y reintenta.');}});}
 descargar(i:EnvioInforme){this.descargando.set(i.informeId);this.error.set('');this.api.descargar(i.informeId).subscribe({next:blob=>{const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=i.nombre;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.descargando.set(null);},error:()=>{this.descargando.set(null);this.error.set('No pudimos descargar el informe. Vuelve a intentarlo.');}});}
}
