import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconComponent } from '../../shared/components/icon.component';
import { CatalogoRequisitos, Requisito, RequisitosService } from './requisitos.service';
@Component({selector:'app-requisitos',imports:[FormsModule,DatePipe,IconComponent],template:`
<div class="page-heading"><div><p class="eyebrow">PREPARA TU TRÁMITE</p><h1>Requisitos y formatos<span class="blue-text">.</span></h1><p class="muted">Conoce qué revisar antes de presentar tu expediente de constancia.</p></div>@if(catalogo()){<span class="badge"><app-icon name="book" />{{catalogo()!.escuelaNombre}}</span>}</div>
@if(loading()){<section class="requisitos-loading" aria-busy="true" role="status"><span class="spinner"></span><span>Consultando los requisitos de tu Escuela…</span></section>}
@else if(error()){<section class="requisitos-message" role="alert"><span class="icon-tile"><app-icon name="info" /></span><h2>{{sinCatalogo()?'Tu catálogo aún no está disponible':'No pudimos consultar los requisitos'}}</h2><p>{{error()}}</p><button (click)="cargar()">Volver a intentar <app-icon name="arrow" /></button></section>}
@else if(catalogo(); as c){
  @if(c.estadoValidacion==='BORRADOR'){<section class="catalogo-aviso" aria-label="Estado de la información"><app-icon name="info" /><div><strong>Lista preliminar, pendiente de confirmación</strong><p>Esta información proviene del levantamiento inicial. Confirma los requisitos vigentes con Secretaría antes de presentar tu solicitud. Los formatos oficiales aparecerán cuando estén publicados.</p></div></section>}
  <div class="requisitos-toolbar"><div><h2>Antes de empezar</h2><p class="muted">{{c.requisitos.length}} referencias · {{c.estadoValidacion==='BORRADOR'?'Versión preliminar':'Catálogo validado'}} · Actualizado {{c.actualizadoEn | date:'dd/MM/yyyy'}}</p></div><label class="requisitos-busqueda"><span class="sr-only">Buscar requisitos</span><app-icon name="book" /><input type="search" [ngModel]="busqueda()" (ngModelChange)="busqueda.set($event)" placeholder="Buscar un requisito" aria-label="Buscar requisitos" /></label></div>
  @if(downloadError()){<div class="alert error-alert" role="alert"><app-icon name="alert" /><span>{{downloadError()}}</span></div>}
  @if(!c.requisitos.length){<section class="requisitos-message"><h2>Todavía no hay requisitos publicados</h2><p>Consulta con Secretaría para conocer la información de tu trámite.</p></section>}
  @else if(!filtrados().length){<section class="requisitos-message" role="status"><h2>No encontramos coincidencias</h2><p>Prueba otra palabra o vuelve a consultar la lista completa.</p><button class="secondary" (click)="busqueda.set('')">Limpiar búsqueda</button></section>}
  @else{<div class="requisitos-grid">@for(r of filtrados();track r.id){<article class="requisito-card"><div class="requisito-heading"><span class="icon-tile"><app-icon name="folder" /></span><span class="requisito-codigo">{{r.codigo}}</span></div><h3>{{r.nombre}}</h3>@if(r.codigo.startsWith("REF-")){<span class="badge">Material de consulta · No se adjunta</span>}<p>{{r.descripcion}}</p><div class="requisito-footer">@if(r.formatoDisponible){<button (click)="descargar(r)" [disabled]="descargando()!==null" [attr.aria-label]="'Descargar formato de '+r.nombre">@if(descargando()===r.id){<span class="spinner" aria-hidden="true"></span>Descargando…}@else{Descargar formato <app-icon name="arrow" />}</button>}@else if(r.codigo==='REF-01'){<div class="plantilla-informe"><a class="button" href="/formatos/informe/estructura-informe-practicas.docx" download="estructura-informe-practicas.docx" aria-label="Descargar plantilla Word de la estructura del informe de prácticas">Descargar plantilla Word <app-icon name="arrow" /></a><small>Plantilla orientativa editable. Confirma la estructura vigente con tu Escuela.</small></div>}@else{<span class="formato-pendiente"><app-icon name="clock" />Formato no publicado</span>}</div></article>}</div>}
  <div class="info-note"><app-icon name="info" /><p>Consultar esta lista no presenta una solicitud ni valida tus documentos. Cuando debas subsanar un informe observado, conservarás los documentos de tu expediente.</p></div>
}
`,styleUrl:'./requisitos.component.css'})
export class RequisitosComponent {
  private readonly service=inject(RequisitosService);private readonly destroy=inject(DestroyRef);
  readonly catalogo=signal<CatalogoRequisitos|null>(null);readonly loading=signal(false);readonly error=signal('');readonly sinCatalogo=signal(false);
  readonly busqueda=signal('');readonly descargando=signal<string|null>(null);readonly downloadError=signal('');
  readonly filtrados=computed(()=>{const term=this.normalizar(this.busqueda());return (this.catalogo()?.requisitos??[]).filter(r=>this.normalizar(r.nombre+' '+r.descripcion+' '+r.codigo).includes(term));});
  constructor(){this.cargar();}
  private normalizar(value:string):string{return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
  cargar():void {
    if(this.loading())return;this.loading.set(true);this.error.set('');this.sinCatalogo.set(false);
    this.service.consultar().pipe(takeUntilDestroyed(this.destroy),finalize(()=>this.loading.set(false))).subscribe({next:c=>this.catalogo.set(c),error:(e:HttpErrorResponse)=>{this.catalogo.set(null);this.sinCatalogo.set(e.status===404);this.error.set(e.status===404?'Secretaría todavía no ha incorporado la lista de tu Escuela. Consulta directamente antes de iniciar el trámite.':e.status===403?'Tu cuenta no tiene permiso para consultar esta sección.':'Comprueba tu conexión y vuelve a intentarlo.');}});
  }
  descargar(r:Requisito):void {
    if(!r.formatoDisponible||this.descargando())return;this.descargando.set(r.id);this.downloadError.set('');
    this.service.descargar(r.id).pipe(takeUntilDestroyed(this.destroy),finalize(()=>this.descargando.set(null))).subscribe({next:blob=>{const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=r.formatoNombre??'formato';link.click();setTimeout(()=>URL.revokeObjectURL(url),0);},error:(e:HttpErrorResponse)=>this.downloadError.set(e.status===404?'El formato ya no está disponible. Actualiza la lista o consulta con Secretaría.':'No se pudo descargar el formato. Intenta nuevamente.')});
  }
}
